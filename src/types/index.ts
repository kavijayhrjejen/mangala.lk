export type Language = 'en' | 'si' | 'ta';

export type UserRole = 'user' | 'manager' | 'admin';

export type Gender = 'male' | 'female';

export type MaritalStatus = 'never_married' | 'divorced' | 'widowed' | 'separated';

export type PhotoPrivacy = 'public' | 'locked';

export type ConnectionMode = 'direct_unlock' | 'mutual_request';

export interface BankDetails {
  bankName: string;
  bankBranch: string;
  accountName: string;
  accountNumber: string;
}

export interface SiteSettings {
  // Branding fields (Admin-only write in settings/branding)
  siteName: string;
  logoUrl: string;
  faviconUrl: string;
  // Operational fields (Admin & Manager write in settings/operations & settings/site)
  connectionMode: ConnectionMode;
  whatsappNumber: string;
  bankDetails: BankDetails;
  boostPriceLkr: number;
  tagline?: string;
  updatedAt?: string;
}

export interface SubscriptionPackage {
  id: string;
  name: string;
  priceLkr: number;
  durationDays: number;
  contactUnlockLimit: number;
  requestLimit?: number;
  interestLimit: number;
  features: string[];
  active: boolean;
  highlighted?: boolean;
}

export interface PartnerPreferences {
  minAge?: number;
  maxAge?: number;
  preferredDistricts?: string[];
  preferredReligion?: string;
  preferredEducation?: string;
  preferredMaritalStatus?: MaritalStatus;
}

export interface UserRecord {
  uid: string;
  profileCode: string; // Anonymous public ID, e.g. MLK-1001
  email: string;
  phone: string;
  displayName: string; // Stored strictly for internal staff (/manage) reference
  gender?: Gender;
  maritalStatus?: MaritalStatus;
  hasChildren?: boolean;
  childrenCount?: string;
  role: UserRole;
  suspended: boolean;
  hasProfile: boolean;
  profileId?: string;
  isVerified?: boolean;
  featuredUntil?: string | null;
  subscriptionPlanId: string;
  subscriptionPlanName: string;
  subscriptionStatus: 'free' | 'active' | 'expired';
  subscriptionExpiry: string | null; // ISO date string
  contactUnlockLimit: number;
  contactUnlocksUsed: number;
  interestLimit: number;
  interestsSentCount: number;
  customLimitsOverride?: boolean;
  unlockedProfileIds: string[];
  savedProfileIds?: string[];
  lastActiveAt?: string;
  createdAt: string;
  updatedAt: string;
  lastUpgradedAt?: string | null;
  upgradedBy?: string;
}

export interface MatrimonialProfile {
  id: string;
  uid: string;
  profileCode: string; // Primary public identifier: MLK-1001, MLK-1002
  name?: string; // NEVER displayed publicly; stored only for internal /manage reference
  age: number;
  gender: Gender;
  maritalStatus?: MaritalStatus;
  hasChildren?: boolean;
  childrenCount?: string;
  height: string;
  district: string;
  religion: string;
  education: string;
  profession: string;
  bio: string;
  contactPhone: string;
  hasContactPhone?: boolean;
  photos: string[];
  isPhotoBlurred?: boolean;
  photoPrivacy: PhotoPrivacy;
  voiceBioUrl?: string;
  partnerPreferences?: PartnerPreferences;
  isVerified?: boolean;
  featuredUntil?: string | null;
  isPaused?: boolean;
  lastActiveAt?: string;
  isLive: boolean;
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export interface ReviewItem {
  id: string;
  name: string;
  location?: string;
  rating: number; // 1-5
  text: string;
  photoUrl?: string;
  createdAt: string;
}

export interface InterestRecord {
  id: string;
  fromUid: string;
  fromProfileCode: string;
  toUid: string;
  toProfileId: string;
  toProfileCode: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
  respondedAt?: string;
}

export type ReportReason =
  | 'fake_info'
  | 'inappropriate_content'
  | 'scam'
  | 'already_married';

export interface ProfileReport {
  id: string;
  profileId: string;
  profileCode: string;
  targetUid: string;
  reporterUid: string;
  reporterProfileCode?: string;
  reason: ReportReason;
  details?: string;
  status: 'open' | 'dismissed' | 'actioned';
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  profileCode: string;
  packageId: string;
  packageName: string;
  amountLkr: number;
  date: string; // YYYY-MM-DD
  month: string; // YYYY-MM
  recordedBy: string;
  note?: string;
  createdAt: string;
}

export type AdPlatform = 'meta' | 'tiktok';

export interface ExpenseRecord {
  id: string;
  platform: AdPlatform;
  amountLkr: number;
  date: string; // YYYY-MM-DD
  month: string; // YYYY-MM
  note?: string;
  recordedBy: string;
  createdAt: string;
}

export interface ManagerInvite {
  id: string;
  email: string;
  name: string;
  active: boolean;
  createdAt: string;
}
