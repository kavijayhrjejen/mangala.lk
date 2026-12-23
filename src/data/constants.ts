import {
  MaritalStatus,
  ReviewItem,
  SiteSettings,
  SubscriptionPackage,
} from '../types';
import { DEFAULT_WHATSAPP_NUMBER } from '../lib/firebase';

export const HERO_COUPLE_IMAGE = '/assets/hero-poruwa-couple.webp';
export const HERITAGE_LAMP_IMAGE = '/assets/heritage-lamp.webp';

export const SRI_LANKAN_DISTRICTS = [
  'Colombo',
  'Gampaha',
  'Kalutara',
  'Kandy',
  'Matale',
  'Nuwara Eliya',
  'Galle',
  'Matara',
  'Hambantota',
  'Jaffna',
  'Kilinochchi',
  'Mannar',
  'Vavuniya',
  'Mullaitivu',
  'Batticaloa',
  'Ampara',
  'Trincomalee',
  'Kurunegala',
  'Puttalam',
  'Anuradhapura',
  'Polonnaruwa',
  'Badulla',
  'Monaragala',
  'Ratnapura',
  'Kegalle',
] as const;

export const RELIGIONS = [
  'Buddhist',
  'Hindu',
  'Islam',
  'Christian',
  'Catholic',
  'Other',
] as const;

export const MARITAL_STATUS_OPTIONS: readonly MaritalStatus[] = [
  'never_married',
  'divorced',
  'widowed',
  'separated',
] as const;

export const EDUCATION_LEVELS = [
  'Bachelors Degree',
  'Masters / Postgraduate',
  'Doctorate / PhD',
  'MBBS / Medical',
  'LLB / Attorney-at-Law',
  'Chartered Accountant / CIMA',
  'Engineering (BSc / Chartered)',
  'Higher National Diploma',
  'G.C.E. Advanced Level',
  'Other Qualification',
] as const;

export const HEIGHT_OPTIONS = [
  "4' 10\" (147 cm)",
  "4' 11\" (150 cm)",
  "5' 0\" (152 cm)",
  "5' 1\" (155 cm)",
  "5' 2\" (157 cm)",
  "5' 3\" (160 cm)",
  "5' 4\" (163 cm)",
  "5' 5\" (165 cm)",
  "5' 6\" (168 cm)",
  "5' 7\" (170 cm)",
  "5' 8\" (173 cm)",
  "5' 9\" (175 cm)",
  "5' 10\" (178 cm)",
  "5' 11\" (180 cm)",
  "6' 0\" (183 cm)",
  "6' 1\" (185 cm)",
  "6' 2\" (188 cm)",
  "6' 3\" (191 cm)",
] as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'Mangala.lk',
  logoUrl: '',
  faviconUrl: '',
  connectionMode: 'direct_unlock',
  whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  bankDetails: {
    bankName: 'Commercial Bank of Ceylon',
    bankBranch: 'Colombo 07 Branch',
    accountName: 'Mangala Matrimonial Services',
    accountNumber: '8004519203',
  },
  boostPriceLkr: 1500,
  tagline: 'Private Sri Lankan Matrimonial Proposals',
};

export const DEFAULT_PACKAGES: SubscriptionPackage[] = [
  {
    id: 'free',
    name: 'Free',
    priceLkr: 0,
    durationDays: 365,
    contactUnlockLimit: 0,
    requestLimit: 5,
    interestLimit: 5,
    features: [
      'Publish your anonymous ID profile immediately',
      'Browse and filter verified Sri Lankan proposals',
      'Shortlist favorite proposals & send connection requests',
      'Full photo blur privacy & pause-profile control',
    ],
    active: true,
    highlighted: false,
  },
  {
    id: 'silver',
    name: 'Silver',
    priceLkr: 2500,
    durationDays: 30,
    contactUnlockLimit: 15,
    requestLimit: 40,
    interestLimit: 40,
    features: [
      'Reveal locked / blurred photographs & private voice bios',
      'Priority WhatsApp membership activation',
      'Valid for 30 days from WhatsApp activation',
    ],
    active: true,
    highlighted: true,
  },
  {
    id: 'gold',
    name: 'Gold',
    priceLkr: 5000,
    durationDays: 90,
    contactUnlockLimit: 50,
    requestLimit: 150,
    interestLimit: 150,
    features: [
      'Full access to locked photographs & voice introductions',
      'Priority support & highest monthly allowance',
      'Valid for 90 days from WhatsApp activation',
    ],
    active: true,
    highlighted: false,
  },
];

export const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    name: 'Member MLK-1018 & MLK-1044',
    location: 'Colombo 07',
    rating: 5,
    text: 'We appreciated the complete anonymity using User IDs and the quiet dignity of the platform. We connected directly within two weeks.',
    createdAt: '2026-09-14T10:00:00.000Z',
  },
  {
    id: 'rev-2',
    name: 'Member MLK-1062',
    location: 'Galle & Jaffna',
    rating: 5,
    text: 'Being able to browse comfortably in Tamil and keep photographs blurred until unlocked gave our family genuine peace of mind.',
    createdAt: '2026-10-08T14:30:00.000Z',
  },
  {
    id: 'rev-3',
    name: 'Member MLK-1091',
    location: 'Kandy',
    rating: 5,
    text: 'Simple sign-in with mobile number and PIN, clear bank transfer details, and Silver activation over WhatsApp took less than ten minutes.',
    createdAt: '2026-11-19T09:15:00.000Z',
  },
];

