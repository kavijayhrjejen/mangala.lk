import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  SUPER_ADMIN_EMAIL,
  generateProfileCode,
  normalizeSriLankanPhone,
  phoneToAuthEmail,
  pinToAuthPassword,
} from '../lib/firebase';
import { Gender, MatrimonialProfile, UserRecord, UserRole } from '../types';

interface AuthContextValue {
  firebaseUser: User | null;
  userRecord: UserRecord | null;
  myProfile: MatrimonialProfile | null;
  loadingAuth: boolean;
  isAdmin: boolean;
  isManager: boolean;
  isStaff: boolean;
  hasActivePaidPlan: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithPhonePin: (phone: string, pin: string) => Promise<void>;
  registerWithPhonePin: (
    name: string,
    phone: string,
    pin: string,
    gender?: Gender
  ) => Promise<void>;
  signOut: () => Promise<void>;
  unlockProfileContact: (profileId: string) => Promise<{ ok: boolean; reason?: string }>;
  sendInterest: (targetProfile: MatrimonialProfile) => Promise<{ ok: boolean; reason?: string }>;
  toggleSavedProfile: (profileId: string) => Promise<{ ok: boolean; saved: boolean }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function ensureUserDocument(
  fbUser: User,
  overrides?: { displayName?: string; phone?: string; gender?: Gender }
): Promise<UserRecord> {
  const userRef = doc(db, 'users', fbUser.uid);
  const emailLower = (fbUser.email || '').toLowerCase();
  const isSuperAdmin = emailLower === SUPER_ADMIN_EMAIL;

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch {
    existingSnap = null;
  }

  let invitedManager = false;
  if (!isSuperAdmin && emailLower && !emailLower.endsWith('@mangala.local')) {
    try {
      const invQ = query(
        collection(db, 'managerInvites'),
        where('email', '==', emailLower),
        where('active', '==', true)
      );
      const invSnap = await getDocs(invQ);
      invitedManager = !invSnap.empty;
    } catch {
      invitedManager = false;
    }
  }

  const nowIso = new Date().toISOString();

  if (existingSnap && existingSnap.exists()) {
    const existing = existingSnap.data() as UserRecord;
    const normalizedCode =
      existing.profileCode && existing.profileCode.startsWith('MLK-')
        ? existing.profileCode
        : generateProfileCode(fbUser.uid);

    if (isSuperAdmin && existing.role !== 'admin') {
      try {
        await updateDoc(userRef, {
          role: 'admin',
          suspended: false,
          profileCode: normalizedCode,
          lastActiveAt: nowIso,
          updatedAt: nowIso,
        });
      } catch {
        // ignore if rules block
      }
      return { ...existing, role: 'admin', suspended: false, profileCode: normalizedCode };
    }
    if (invitedManager && existing.role === 'user') {
      try {
        await updateDoc(userRef, {
          role: 'manager',
          profileCode: normalizedCode,
          lastActiveAt: nowIso,
          updatedAt: nowIso,
        });
      } catch {
        // ignore
      }
      return { ...existing, role: 'manager', profileCode: normalizedCode };
    }
    return { ...existing, profileCode: normalizedCode };
  }

  const inferredPhone =
    overrides?.phone ||
    (emailLower.endsWith('@mangala.local') ? emailLower.replace('@mangala.local', '') : '');

  const assignedRole: UserRole = isSuperAdmin
    ? 'admin'
    : invitedManager
      ? 'manager'
      : 'user';

  const newRecord: UserRecord = {
    uid: fbUser.uid,
    profileCode: generateProfileCode(fbUser.uid),
    email: emailLower,
    phone: inferredPhone,
    displayName: overrides?.displayName || fbUser.displayName || inferredPhone || 'Member',
    ...(overrides?.gender ? { gender: overrides.gender } : {}),
    role: assignedRole,
    suspended: false,
    hasProfile: false,
    isVerified: false,
    featuredUntil: null,
    subscriptionPlanId: 'free',
    subscriptionPlanName: 'Free',
    subscriptionStatus: 'free',
    subscriptionExpiry: null,
    contactUnlockLimit: 0,
    contactUnlocksUsed: 0,
    interestLimit: 5,
    interestsSentCount: 0,
    unlockedProfileIds: [],
    savedProfileIds: [],
    lastActiveAt: nowIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  try {
    await setDoc(userRef, newRecord, { merge: true });
  } catch (err) {
    console.warn('Could not persist user doc to Firestore:', err);
  }

  return newRecord;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userRecord, setUserRecord] = useState<UserRecord | null>(null);
  const [myProfile, setMyProfile] = useState<MatrimonialProfile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    let unsubUserDoc: (() => void) | null = null;
    let unsubProfileDoc: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (unsubUserDoc) {
        unsubUserDoc();
        unsubUserDoc = null;
      }
      if (unsubProfileDoc) {
        unsubProfileDoc();
        unsubProfileDoc = null;
      }

      setFirebaseUser(fbUser);

      if (!fbUser) {
        setUserRecord(null);
        setMyProfile(null);
        setLoadingAuth(false);
        return;
      }

      try {
        const ensured = await ensureUserDocument(fbUser);
        setUserRecord(ensured);

        // Throttled lastActiveAt heartbeat (once per 15 mins to protect Free Tier writes)
        const stampKey = `mlk_active_${fbUser.uid}`;
        const lastStamp = Number(sessionStorage.getItem(stampKey) || '0');
        if (Date.now() - lastStamp > 15 * 60 * 1000) {
          sessionStorage.setItem(stampKey, String(Date.now()));
          const nowIso = new Date().toISOString();
          updateDoc(doc(db, 'users', fbUser.uid), { lastActiveAt: nowIso }).catch(() => {});
          updateDoc(doc(db, 'profiles', fbUser.uid), { lastActiveAt: nowIso }).catch(() => {});
        }

        unsubUserDoc = onSnapshot(
          doc(db, 'users', fbUser.uid),
          (snap) => {
            if (snap.exists()) {
              const data = snap.data() as UserRecord;
              const isSuper = (fbUser.email || '').toLowerCase() === SUPER_ADMIN_EMAIL;
              setUserRecord({
                ...data,
                role: isSuper ? 'admin' : data.role,
              });
            }
          },
          () => {}
        );

        unsubProfileDoc = onSnapshot(
          doc(db, 'profiles', fbUser.uid),
          (snap) => {
            if (snap.exists()) {
              setMyProfile({
                id: snap.id,
                ...(snap.data() as Omit<MatrimonialProfile, 'id'>),
              });
            } else {
              setMyProfile(null);
            }
          },
          () => setMyProfile(null)
        );
      } finally {
        setLoadingAuth(false);
      }
    });

    return () => {
      unsubAuth();
      if (unsubUserDoc) unsubUserDoc();
      if (unsubProfileDoc) unsubProfileDoc();
    };
  }, []);

  const isAdmin = Boolean(
    firebaseUser &&
      ((firebaseUser.email || '').toLowerCase() === SUPER_ADMIN_EMAIL ||
        (userRecord?.role === 'admin' && !userRecord?.suspended))
  );

  const isManager = Boolean(
    firebaseUser && userRecord?.role === 'manager' && !userRecord?.suspended
  );

  const isStaff = isAdmin || isManager;

  const hasActivePaidPlan = Boolean(
    userRecord &&
      !userRecord.suspended &&
      userRecord.subscriptionPlanId !== 'free' &&
      userRecord.subscriptionStatus === 'active' &&
      (!userRecord.subscriptionExpiry ||
        new Date(userRecord.subscriptionExpiry).getTime() > Date.now())
  );

  const signInWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    await ensureUserDocument(result.user);
  };

  const signInWithPhonePin = async (phone: string, pin: string) => {
    const canonical = normalizeSriLankanPhone(phone);
    if (canonical.length < 11) {
      throw new Error('Please enter a valid Sri Lankan mobile number (e.g. 077 123 4567).');
    }
    if (!/^\d{4,6}$/.test(pin.trim())) {
      throw new Error('PIN must be 4 to 6 digits.');
    }
    const email = phoneToAuthEmail(canonical);
    const password = pinToAuthPassword(pin);
    const cred = await signInWithEmailAndPassword(auth, email, password);
    await ensureUserDocument(cred.user, { phone: canonical });
  };

  const registerWithPhonePin = async (
    name: string,
    phone: string,
    pin: string,
    gender?: Gender
  ) => {
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      throw new Error('Please enter your full name.');
    }
    const canonical = normalizeSriLankanPhone(phone);
    if (canonical.length < 11) {
      throw new Error('Please enter a valid Sri Lankan mobile number (e.g. 077 123 4567).');
    }
    if (!/^\d{4,6}$/.test(pin.trim())) {
      throw new Error('PIN must be 4 to 6 digits.');
    }
    const email = phoneToAuthEmail(canonical);
    const password = pinToAuthPassword(pin);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: cleanName });
    await ensureUserDocument(cred.user, {
      displayName: cleanName,
      phone: canonical,
      gender,
    });
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  const unlockProfileContact = async (
    profileId: string
  ): Promise<{ ok: boolean; reason?: string }> => {
    if (!firebaseUser || !userRecord) {
      return { ok: false, reason: 'Please sign in first.' };
    }
    if (userRecord.unlockedProfileIds?.includes(profileId)) {
      return { ok: true };
    }
    if (!hasActivePaidPlan) {
      return { ok: false, reason: 'Upgrade to a Silver or Gold plan to unlock contact numbers.' };
    }
    const remaining = (userRecord.contactUnlockLimit || 0) - (userRecord.contactUnlocksUsed || 0);
    if (remaining <= 0) {
      return { ok: false, reason: 'You have used all contact unlocks for your current plan.' };
    }

    const userRef = doc(db, 'users', firebaseUser.uid);
    await updateDoc(userRef, {
      unlockedProfileIds: arrayUnion(profileId),
      contactUnlocksUsed: increment(1),
      lastActiveAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return { ok: true };
  };

  const sendInterest = async (
    targetProfile: MatrimonialProfile
  ): Promise<{ ok: boolean; reason?: string }> => {
    if (!firebaseUser || !userRecord) {
      return { ok: false, reason: 'Please sign in to express interest.' };
    }
    if (targetProfile.uid === firebaseUser.uid) {
      return { ok: false, reason: 'This is your own profile.' };
    }
    const limit = userRecord.interestLimit ?? 5;
    const used = userRecord.interestsSentCount ?? 0;
    if (used >= limit) {
      return { ok: false, reason: 'You have reached your proposal interest limit. Upgrade to send more.' };
    }

    // Store strictly anonymous Profile IDs (no real names exposed)
    await addDoc(collection(db, 'interests'), {
      fromUid: firebaseUser.uid,
      fromProfileCode: myProfile?.profileCode || userRecord.profileCode,
      toUid: targetProfile.uid,
      toProfileId: targetProfile.id,
      toProfileCode: targetProfile.profileCode,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        interestsSentCount: increment(1),
        lastActiveAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } catch {
      // ignore local fallback
    }

    return { ok: true };
  };

  const toggleSavedProfile = async (
    profileId: string
  ): Promise<{ ok: boolean; saved: boolean }> => {
    if (!firebaseUser || !userRecord) {
      return { ok: false, saved: false };
    }
    const currentlySaved = Boolean(userRecord.savedProfileIds?.includes(profileId));
    const userRef = doc(db, 'users', firebaseUser.uid);

    // Optimistic local state update for snappy UX
    setUserRecord((prev) => {
      if (!prev) return prev;
      const list = prev.savedProfileIds || [];
      return {
        ...prev,
        savedProfileIds: currentlySaved
          ? list.filter((id) => id !== profileId)
          : [...list, profileId],
      };
    });

    try {
      await updateDoc(userRef, {
        savedProfileIds: currentlySaved ? arrayRemove(profileId) : arrayUnion(profileId),
        updatedAt: new Date().toISOString(),
      });
      return { ok: true, saved: !currentlySaved };
    } catch {
      return { ok: false, saved: currentlySaved };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        userRecord,
        myProfile,
        loadingAuth,
        isAdmin,
        isManager,
        isStaff,
        hasActivePaidPlan,
        signInWithGoogle,
        signInWithPhonePin,
        registerWithPhonePin,
        signOut,
        unlockProfileContact,
        sendInterest,
        toggleSavedProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
