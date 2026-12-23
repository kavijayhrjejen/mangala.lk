import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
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
  getConnectionPairId,
  normalizeSriLankanPhone,
  phoneToAuthEmail,
  pinToAuthPassword,
  resolveEffectiveUserLimits,
} from '../lib/firebase';
import { useSiteConfig } from './SiteConfigContext';
import {
  Gender,
  InterestRecord,
  MaritalStatus,
  MatrimonialProfile,
  UserRecord,
  UserRole,
} from '../types';

export interface ConnectionRelationship {
  request: InterestRecord | null;
  direction: 'sent' | 'received' | null;
  status: 'none' | 'pending' | 'accepted' | 'declined';
  isAccepted: boolean;
}

interface AuthContextValue {
  firebaseUser: User | null;
  userRecord: UserRecord | null;
  myProfile: MatrimonialProfile | null;
  loadingAuth: boolean;
  isAdmin: boolean;
  isManager: boolean;
  isStaff: boolean;
  hasActivePaidPlan: boolean;
  effectiveContactLimit: number;
  effectiveRequestLimit: number;
  remainingContactUnlocks: number;
  remainingRequests: number;
  sentRequests: InterestRecord[];
  receivedRequests: InterestRecord[];
  pendingReceivedCount: number;
  getConnectionWith: (targetUid: string) => ConnectionRelationship;
  isMutuallyConnectedWith: (targetUid: string) => boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithPhonePin: (phone: string, pin: string) => Promise<void>;
  registerWithPhonePin: (
    name: string,
    phone: string,
    pin: string,
    gender?: Gender,
    maritalInfo?: {
      maritalStatus?: MaritalStatus;
      hasChildren?: boolean;
      childrenCount?: string;
    }
  ) => Promise<void>;
  signOut: () => Promise<void>;
  unlockProfileContact: (profileId: string) => Promise<{ ok: boolean; reason?: string }>;
  sendInterest: (targetProfile: MatrimonialProfile) => Promise<{ ok: boolean; reason?: string }>;
  respondToRequest: (
    requestId: string,
    decision: 'accepted' | 'declined'
  ) => Promise<{ ok: boolean; reason?: string }>;
  toggleSavedProfile: (profileId: string) => Promise<{ ok: boolean; saved: boolean }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const userCacheKey = (uid: string) => `mlk_user_rec_${uid}`;
const profileCacheKey = (uid: string) => `mlk_my_prof_${uid}`;

function readLocalJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeLocalJson(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

async function ensureUserDocument(
  fbUser: User,
  overrides?: {
    displayName?: string;
    phone?: string;
    gender?: Gender;
    maritalStatus?: MaritalStatus;
    hasChildren?: boolean;
    childrenCount?: string;
  }
): Promise<UserRecord> {
  const userRef = doc(db, 'users', fbUser.uid);
  const emailLower = (fbUser.email || '').toLowerCase();
  const isSuperAdmin = emailLower === SUPER_ADMIN_EMAIL;
  const nowIso = new Date().toISOString();

  let existingSnap = null;
  try {
    existingSnap = await getDoc(userRef);
  } catch {
    existingSnap = null;
  }

  if (existingSnap && existingSnap.exists()) {
    const existing = existingSnap.data() as UserRecord;
    const normalizedCode =
      existing.profileCode && existing.profileCode.startsWith('MLK-')
        ? existing.profileCode
        : generateProfileCode(fbUser.uid);

    // Super Admin auto-elevation
    if (isSuperAdmin && existing.role !== 'admin') {
      updateDoc(userRef, {
        role: 'admin',
        suspended: false,
        profileCode: normalizedCode,
        lastActiveAt: nowIso,
        updatedAt: nowIso,
      }).catch(() => {});
      return { ...existing, role: 'admin', suspended: false, profileCode: normalizedCode };
    }

    // Check manager invite in background ONLY for non-phone Google accounts with 'user' role (never blocks login!)
    if (
      !isSuperAdmin &&
      existing.role === 'user' &&
      emailLower &&
      !emailLower.endsWith('@mangala.local')
    ) {
      getDocs(
        query(
          collection(db, 'managerInvites'),
          where('email', '==', emailLower),
          where('active', '==', true)
        )
      )
        .then((invSnap) => {
          if (!invSnap.empty) {
            updateDoc(userRef, {
              role: 'manager',
              profileCode: normalizedCode,
              updatedAt: new Date().toISOString(),
            }).catch(() => {});
          }
        })
        .catch(() => {});
    }

    return { ...existing, profileCode: normalizedCode };
  }

  // Brand-new account creation: check manager invite only for Google emails
  let invitedManager = false;
  if (!isSuperAdmin && emailLower && !emailLower.endsWith('@mangala.local')) {
    try {
      const invSnap = await getDocs(
        query(
          collection(db, 'managerInvites'),
          where('email', '==', emailLower),
          where('active', '==', true)
        )
      );
      invitedManager = !invSnap.empty;
    } catch {
      invitedManager = false;
    }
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
    ...(overrides?.maritalStatus ? { maritalStatus: overrides.maritalStatus } : {}),
    ...(overrides?.maritalStatus && overrides.maritalStatus !== 'never_married'
      ? {
          hasChildren: Boolean(overrides.hasChildren),
          ...(overrides.hasChildren && overrides.childrenCount?.trim()
            ? { childrenCount: overrides.childrenCount.trim() }
            : {}),
        }
      : {}),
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

  setDoc(userRef, newRecord, { merge: true }).catch(() => {});
  return newRecord;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { packages } = useSiteConfig();

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userRecord, setUserRecord] = useState<UserRecord | null>(null);
  const [myProfile, setMyProfile] = useState<MatrimonialProfile | null>(null);
  const [sentRequests, setSentRequests] = useState<InterestRecord[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<InterestRecord[]>([]);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    let unsubUserDoc: (() => void) | null = null;
    let unsubProfileDoc: (() => void) | null = null;
    let unsubSentReq: (() => void) | null = null;
    let unsubRecvReq: (() => void) | null = null;

    const cleanupListeners = () => {
      if (unsubUserDoc) {
        unsubUserDoc();
        unsubUserDoc = null;
      }
      if (unsubProfileDoc) {
        unsubProfileDoc();
        unsubProfileDoc = null;
      }
      if (unsubSentReq) {
        unsubSentReq();
        unsubSentReq = null;
      }
      if (unsubRecvReq) {
        unsubRecvReq();
        unsubRecvReq = null;
      }
    };

    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      cleanupListeners();
      setFirebaseUser(fbUser);

      if (!fbUser) {
        setUserRecord(null);
        setMyProfile(null);
        setSentRequests([]);
        setReceivedRequests([]);
        setLoadingAuth(false);
        return;
      }

      // 1. Instant local cache hydration -> zero-wait login & reload!
      const cachedUser = readLocalJson<UserRecord>(userCacheKey(fbUser.uid));
      const cachedProf = readLocalJson<MatrimonialProfile>(profileCacheKey(fbUser.uid));
      if (cachedUser) {
        setUserRecord(cachedUser);
        if (cachedProf) setMyProfile(cachedProf);
        setLoadingAuth(false);
      }

      // 2. Attach live Firestore listeners in parallel (non-blocking)
      unsubUserDoc = onSnapshot(
        doc(db, 'users', fbUser.uid),
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as UserRecord;
            const isSuper = (fbUser.email || '').toLowerCase() === SUPER_ADMIN_EMAIL;
            const resolved: UserRecord = {
              ...data,
              role: isSuper ? 'admin' : data.role,
            };
            setUserRecord(resolved);
            writeLocalJson(userCacheKey(fbUser.uid), resolved);
            setLoadingAuth(false);
          }
        },
        () => {}
      );

      unsubProfileDoc = onSnapshot(
        doc(db, 'profiles', fbUser.uid),
        (snap) => {
          if (snap.exists()) {
            const prof: MatrimonialProfile = {
              id: snap.id,
              ...(snap.data() as Omit<MatrimonialProfile, 'id'>),
            };
            setMyProfile(prof);
            writeLocalJson(profileCacheKey(fbUser.uid), prof);
          } else {
            setMyProfile(null);
            writeLocalJson(profileCacheKey(fbUser.uid), null);
          }
        },
        () => {}
      );

      unsubSentReq = onSnapshot(
        query(collection(db, 'interests'), where('fromUid', '==', fbUser.uid)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<InterestRecord, 'id'>) }))
            .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setSentRequests(items);
        },
        () => {}
      );

      unsubRecvReq = onSnapshot(
        query(collection(db, 'interests'), where('toUid', '==', fbUser.uid)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<InterestRecord, 'id'>) }))
            .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setReceivedRequests(items);
        },
        () => {}
      );

      // 3. Ensure user document exists (non-blocking if already cached!)
      try {
        const ensured = await ensureUserDocument(fbUser);
        setUserRecord(ensured);
        writeLocalJson(userCacheKey(fbUser.uid), ensured);

        // Throttled lastActiveAt heartbeat (once per 15 mins)
        const stampKey = `mlk_active_${fbUser.uid}`;
        const lastStamp = Number(sessionStorage.getItem(stampKey) || '0');
        if (Date.now() - lastStamp > 15 * 60 * 1000) {
          sessionStorage.setItem(stampKey, String(Date.now()));
          const nowIso = new Date().toISOString();
          updateDoc(doc(db, 'users', fbUser.uid), { lastActiveAt: nowIso }).catch(() => {});
          updateDoc(doc(db, 'profiles', fbUser.uid), { lastActiveAt: nowIso }).catch(() => {});
        }
      } finally {
        setLoadingAuth(false);
      }
    });

    return () => {
      unsubAuth();
      cleanupListeners();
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

  // Dynamic package limits (updates immediately whenever Admin/Manager edits Package Manager)
  const { contactUnlockLimit: effectiveContactLimit, requestLimit: effectiveRequestLimit } =
    useMemo(
      () => resolveEffectiveUserLimits(userRecord, packages, hasActivePaidPlan),
      [userRecord, packages, hasActivePaidPlan]
    );

  const remainingContactUnlocks = Math.max(
    0,
    effectiveContactLimit - (userRecord?.contactUnlocksUsed || 0)
  );
  const remainingRequests = Math.max(
    0,
    effectiveRequestLimit - (userRecord?.interestsSentCount || 0)
  );

  const acceptedPartnerUids = useMemo(() => {
    const set = new Set<string>();
    for (const req of sentRequests) {
      if (req.status === 'accepted') {
        set.add(req.toUid);
        if (req.toProfileId) set.add(req.toProfileId);
      }
    }
    for (const req of receivedRequests) {
      if (req.status === 'accepted') {
        set.add(req.fromUid);
      }
    }
    return set;
  }, [sentRequests, receivedRequests]);

  const pendingReceivedCount = useMemo(
    () => receivedRequests.filter((r) => r.status === 'pending').length,
    [receivedRequests]
  );

  const isMutuallyConnectedWith = (targetUid: string): boolean => {
    return acceptedPartnerUids.has(targetUid);
  };

  const getConnectionWith = (targetUid: string): ConnectionRelationship => {
    const outgoing = sentRequests.find(
      (r) => r.toUid === targetUid || r.toProfileId === targetUid
    );
    const incoming = receivedRequests.find((r) => r.fromUid === targetUid);

    // Prioritize an accepted relationship in either direction
    if (outgoing?.status === 'accepted') {
      return { request: outgoing, direction: 'sent', status: 'accepted', isAccepted: true };
    }
    if (incoming?.status === 'accepted') {
      return { request: incoming, direction: 'received', status: 'accepted', isAccepted: true };
    }
    // Next prioritize pending incoming so the receiver can Accept/Decline right away
    if (incoming?.status === 'pending') {
      return { request: incoming, direction: 'received', status: 'pending', isAccepted: false };
    }
    if (outgoing) {
      return {
        request: outgoing,
        direction: 'sent',
        status: outgoing.status,
        isAccepted: false,
      };
    }
    if (incoming) {
      return {
        request: incoming,
        direction: 'received',
        status: incoming.status,
        isAccepted: false,
      };
    }
    return { request: null, direction: null, status: 'none', isAccepted: false };
  };

  // Fast login: resolve immediately after Firebase Auth completes; onAuthStateChanged syncs doc once
  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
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
    await signInWithEmailAndPassword(auth, email, password);
  };

  const registerWithPhonePin = async (
    name: string,
    phone: string,
    pin: string,
    gender?: Gender,
    maritalInfo?: {
      maritalStatus?: MaritalStatus;
      hasChildren?: boolean;
      childrenCount?: string;
    }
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
    await Promise.all([
      updateProfile(cred.user, { displayName: cleanName }).catch(() => {}),
      ensureUserDocument(cred.user, {
        displayName: cleanName,
        phone: canonical,
        gender,
        maritalStatus: maritalInfo?.maritalStatus,
        hasChildren: maritalInfo?.hasChildren,
        childrenCount: maritalInfo?.childrenCount,
      }),
    ]);
  };

  const signOut = async () => {
    if (firebaseUser) {
      writeLocalJson(userCacheKey(firebaseUser.uid), null);
      writeLocalJson(profileCacheKey(firebaseUser.uid), null);
    }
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
    if (!hasActivePaidPlan && effectiveContactLimit <= 0) {
      return { ok: false, reason: 'Upgrade to a Silver or Gold plan to unlock contact numbers.' };
    }
    if (remainingContactUnlocks <= 0) {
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
      return { ok: false, reason: 'Please sign in to send a connection request.' };
    }
    if (targetProfile.uid === firebaseUser.uid) {
      return { ok: false, reason: 'This is your own profile.' };
    }

    const existingRel = getConnectionWith(targetProfile.uid);
    if (existingRel.isAccepted) {
      return { ok: true };
    }
    if (existingRel.direction === 'sent' && existingRel.status === 'pending') {
      return { ok: true };
    }
    if (existingRel.direction === 'received' && existingRel.status === 'pending') {
      return {
        ok: false,
        reason: 'This member already sent you a request. You can accept it directly.',
      };
    }

    if (remainingRequests <= 0) {
      return { ok: false, reason: 'Connection request limit reached on your current plan.' };
    }

    const nowIso = new Date().toISOString();
    const pairDocId = getConnectionPairId(firebaseUser.uid, targetProfile.uid);

    await Promise.all([
      setDoc(doc(db, 'interests', pairDocId), {
        fromUid: firebaseUser.uid,
        fromProfileCode: myProfile?.profileCode || userRecord.profileCode,
        toUid: targetProfile.uid,
        toProfileId: targetProfile.id,
        toProfileCode: targetProfile.profileCode,
        status: 'pending',
        createdAt: nowIso,
      }),
      updateDoc(doc(db, 'users', firebaseUser.uid), {
        interestsSentCount: increment(1),
        lastActiveAt: nowIso,
        updatedAt: nowIso,
      }),
    ]);

    return { ok: true };
  };

  const respondToRequest = async (
    requestId: string,
    decision: 'accepted' | 'declined'
  ): Promise<{ ok: boolean; reason?: string }> => {
    if (!firebaseUser || !userRecord) {
      return { ok: false, reason: 'Please sign in first.' };
    }
    const nowIso = new Date().toISOString();
    await updateDoc(doc(db, 'interests', requestId), {
      status: decision,
      respondedAt: nowIso,
    });
    return { ok: true };
  };

  const toggleSavedProfile = async (
    profileId: string
  ): Promise<{ ok: boolean; saved: boolean }> => {
    if (!firebaseUser || !userRecord) {
      return { ok: false, saved: false };
    }
    const alreadySaved = Boolean(userRecord.savedProfileIds?.includes(profileId));
    const userRef = doc(db, 'users', firebaseUser.uid);
    await updateDoc(userRef, {
      savedProfileIds: alreadySaved ? arrayRemove(profileId) : arrayUnion(profileId),
      lastActiveAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return { ok: true, saved: !alreadySaved };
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
        effectiveContactLimit,
        effectiveRequestLimit,
        remainingContactUnlocks,
        remainingRequests,
        sentRequests,
        receivedRequests,
        pendingReceivedCount,
        getConnectionWith,
        isMutuallyConnectedWith,
        signInWithGoogle,
        signInWithPhonePin,
        registerWithPhonePin,
        signOut,
        unlockProfileContact,
        sendInterest,
        respondToRequest,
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

