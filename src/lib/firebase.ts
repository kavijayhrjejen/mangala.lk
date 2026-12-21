import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import type { SubscriptionPackage, UserRecord } from '../types';

export const SUPER_ADMIN_EMAIL = (
  import.meta.env.VITE_SUPER_ADMIN_EMAIL || 'kjayashan9@gmail.com'
).toLowerCase();

export const DEFAULT_WHATSAPP_NUMBER =
  import.meta.env.VITE_DEFAULT_WHATSAPP || '94777101011';

const firebaseConfig = {
  apiKey:
    import.meta.env.VITE_FIREBASE_API_KEY ||
    'AIzaSyCiFwmsh9PGb8Qr6SRqzQQHJ0ZovJJpXP0',
  authDomain:
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'mangala-lk.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'mangala-lk',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    'mangala-lk.firebasestorage.app',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '606076157655',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '1:606076157655:web:d6b7bc1292c1374c283a92',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function normalizeSriLankanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('94') && digits.length >= 11) {
    return digits;
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return `94${digits.slice(1)}`;
  }
  if (digits.length === 9 && digits.startsWith('7')) {
    return `94${digits}`;
  }
  return digits;
}

export function phoneToAuthEmail(phone: string): string {
  const canonical = normalizeSriLankanPhone(phone);
  return `${canonical}@mangala.local`;
}

export function pinToAuthPassword(pin: string): string {
  const cleanPin = pin.trim();
  return `MGL#${cleanPin}#LK26`;
}

/**
 * Generate a clean, anonymous unique Profile/User ID (e.g., MLK-1042, MLK-5829).
 */
export function generateProfileCode(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) % 8999;
  }
  const num = Math.abs(hash) + 1001;
  return `MLK-${num}`;
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanPhone = normalizeSriLankanPhone(phoneNumber || DEFAULT_WHATSAPP_NUMBER);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppShareUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function isProfileFeatured(featuredUntil?: string | null): boolean {
  if (!featuredUntil) return false;
  const ts = new Date(featuredUntil).getTime();
  return !Number.isNaN(ts) && ts > Date.now();
}

export function formatLastActive(
  isoDate: string | undefined,
  labels: { today: string; yesterday: string; daysAgo: string; weekAgo: string }
): string {
  if (!isoDate) return labels.today;
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return labels.today;
  const diffDays = Math.floor((Date.now() - ts) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return labels.today;
  if (diffDays === 1) return labels.yesterday;
  if (diffDays <= 7) return labels.daysAgo.replace('{n}', String(diffDays));
  return labels.weekAgo;
}

/**
 * User-controlled photo blur check.
 * Returns true ONLY when the profile owner explicitly enabled the "Blur / Hide My Photo" privacy toggle.
 */
export function isProfilePhotoBlurred(profile: {
  isPhotoBlurred?: boolean;
  photoPrivacy?: string;
}): boolean {
  if (typeof profile.isPhotoBlurred === 'boolean') {
    return profile.isPhotoBlurred;
  }
  return profile.photoPrivacy === 'locked';
}

/**
 * Deterministic pair document ID for mutual connection requests (`minUid_maxUid`).
 * Prevents duplicate requests between the same pair and enables O(1) Firestore security rule lookups.
 */
export function getConnectionPairId(uidA: string, uidB: string): string {
  return uidA < uidB ? `${uidA}_${uidB}` : `${uidB}_${uidA}`;
}

/**
 * Resolve a user's effective Contact Unlock Limit & Connection Request Limit dynamically from
 * their active Subscription Package (so admin changes in Package Manager take effect immediately),
 * while still respecting explicit per-user overrides set in User Management.
 */
export function resolveEffectiveUserLimits(
  userRecord: UserRecord | null,
  packages: SubscriptionPackage[],
  hasActivePaidPlan: boolean
): { contactUnlockLimit: number; requestLimit: number } {
  if (!userRecord) {
    const freePkg = packages.find((p) => p.id === 'free');
    return {
      contactUnlockLimit: freePkg?.contactUnlockLimit ?? 0,
      requestLimit: freePkg?.requestLimit ?? freePkg?.interestLimit ?? 5,
    };
  }

  const effectivePlanId = hasActivePaidPlan ? userRecord.subscriptionPlanId : 'free';
  const matchedPkg =
    packages.find((p) => p.id === effectivePlanId) || packages.find((p) => p.id === 'free');

  if (userRecord.customLimitsOverride) {
    return {
      contactUnlockLimit: Math.max(0, userRecord.contactUnlockLimit || 0),
      requestLimit: Math.max(0, userRecord.interestLimit ?? 5),
    };
  }

  return {
    contactUnlockLimit: Math.max(
      0,
      matchedPkg ? matchedPkg.contactUnlockLimit : userRecord.contactUnlockLimit || 0
    ),
    requestLimit: Math.max(
      0,
      matchedPkg
        ? (matchedPkg.requestLimit ?? matchedPkg.interestLimit ?? 5)
        : (userRecord.interestLimit ?? 5)
    ),
  };
}

/**
 * Fetch a member's protected contact phone number from `profiles/{profileId}/private/contact`
 * (protected by Firestore Security Rules) with graceful fallback to legacy `profile.contactPhone`.
 */
export async function fetchProtectedContactPhone(
  profileId: string,
  fallbackPhone?: string
): Promise<string> {
  try {
    const snap = await getDoc(doc(db, 'profiles', profileId, 'private', 'contact'));
    if (snap.exists()) {
      const data = snap.data() as { contactPhone?: string };
      if (data.contactPhone && data.contactPhone.trim()) {
        return data.contactPhone.trim();
      }
    }
  } catch {
    // Fall back to legacy field if private subcollection isn't readable or deployed yet
  }
  return (fallbackPhone || '').trim();
}


