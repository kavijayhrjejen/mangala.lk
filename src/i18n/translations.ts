import { Language } from '../types';

export interface TranslationDictionary {
  // Navigation
  navHome: string;
  navProposals: string;
  navPackages: string;
  navCreateProfile: string;
  navMyProfile: string;
  navSignIn: string;
  navSignOut: string;

  // Hero
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroMetricDirect: string;
  heroMetricDirectDesc: string;
  heroMetricPrivacy: string;
  heroMetricPrivacyDesc: string;
  heroMetricTrilingual: string;
  heroMetricTrilingualDesc: string;

  // Home Sections
  featuredHeading: string;
  featuredSubheading: string;
  viewAllProposals: string;
  howItWorksHeading: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  reviewsHeading: string;
  reviewsSubheading: string;

  // Directory & Filters
  directoryTitle: string;
  directorySubtitle: string;
  filterGender: string;
  genderAll: string;
  genderFemale: string;
  genderMale: string;
  filterDistrict: string;
  allDistricts: string;
  filterReligion: string;
  allReligions: string;
  filterAgeMin: string;
  filterAgeMax: string;
  filterSearchPlaceholder: string;
  resetFilters: string;
  resultsCount: string;
  noProfilesFound: string;
  noProfilesHint: string;
  loadMoreBtn: string;
  loadingMore: string;

  // Profile Cards & Details
  yearsShort: string;
  verifiedLabel: string;
  featuredLabel: string;
  activeToday: string;
  activeYesterday: string;
  activeDaysAgo: string;
  activeWeekAgo: string;
  photoPrivateLabel: string;
  photoProtectedLabel: string;
  noPhotoLabel: string;
  photoUnlockHint: string;
  roleBride: string;
  roleGroom: string;
  roleBrideOption: string;
  roleGroomOption: string;
  fieldGenderPrompt: string;
  selectGenderError: string;
  viewProfile: string;
  backToDirectory: string;
  profileCodeLabel: string;
  ageLabel: string;
  heightLabel: string;
  districtLabel: string;
  religionLabel: string;
  educationLabel: string;
  professionLabel: string;
  aboutLabel: string;
  voiceBioLabel: string;
  voiceBioLockedHint: string;
  contactSectionTitle: string;
  contactLockedMessage: string;
  unlockContactBtn: string;
  upgradeToUnlockBtn: string;
  contactUnlockedLabel: string;
  callNow: string;
  chatOnWhatsApp: string;
  shareWhatsAppBtn: string;
  saveShortlistBtn: string;
  savedShortlistBtn: string;
  sendInterestBtn: string;
  interestSentLabel: string;
  interestLimitReached: string;
  ownProfileBadge: string;
  editMyProfileBtn: string;
  gateSignInTitle: string;
  gateSignInDesc: string;
  gateSignInBtn: string;
  gateCompleteProfileTitle: string;
  gateCompleteProfileDesc: string;
  gateCompleteProfileBtn: string;

  // Report Modal
  reportProfileBtn: string;
  reportModalTitle: string;
  reportReasonLabel: string;
  reportReasonFake: string;
  reportReasonInappropriate: string;
  reportReasonScam: string;
  reportReasonMarried: string;
  reportNotePlaceholder: string;
  reportSubmitBtn: string;
  reportSuccessMsg: string;

  // Create / Edit Profile
  createProfileTitle: string;
  editProfileTitle: string;
  createProfileSubtitle: string;
  instantLiveNotice: string;
  fieldFullName: string;
  fieldFullNamePrivacyHint: string;
  fieldAge: string;
  fieldGender: string;
  fieldHeight: string;
  fieldDistrict: string;
  fieldReligion: string;
  fieldEducation: string;
  fieldProfession: string;
  fieldContactPhone: string;
  fieldBio: string;
  fieldPhotos: string;
  uploadPhotoBtn: string;
  compressingPhoto: string;
  photoLimitNote: string;
  photoPrivacyTitle: string;
  photoPrivacyPublic: string;
  photoPrivacyPublicDesc: string;
  photoPrivacyLocked: string;
  photoPrivacyLockedDesc: string;
  voiceBioSectionTitle: string;
  voiceBioSectionDesc: string;
  recordVoiceBtn: string;
  stopRecordingBtn: string;
  uploadAudioBtn: string;
  removeVoiceBtn: string;
  preferencesTitle: string;
  preferencesSubtitle: string;
  prefAgeRange: string;
  prefDistricts: string;
  prefReligion: string;
  prefEducation: string;
  pauseProfileTitle: string;
  pauseProfileDesc: string;
  profilePausedBadge: string;
  publishProfileBtn: string;
  saveChangesBtn: string;
  profileSavedSuccess: string;

  // Auth
  authTitle: string;
  authSubtitle: string;
  continueWithGoogle: string;
  orUsePhonePin: string;
  tabSignIn: string;
  tabRegister: string;
  phoneLabel: string;
  phonePlaceholder: string;
  pinLabel: string;
  pinPlaceholder: string;
  pinHelper: string;
  nameLabel: string;
  namePlaceholder: string;
  signInWithPhoneBtn: string;
  createAccountBtn: string;
  forgotPinWhatsApp: string;

  // Packages & Bank Checkout
  packagesTitle: string;
  packagesSubtitle: string;
  currentPlanLabel: string;
  freeLabel: string;
  daysValidity: string;
  contactUnlocksLabel: string;
  interestsAllowedLabel: string;
  upgradePayWhatsApp: string;
  activePlanBtn: string;
  whatsappPaymentNote: string;
  boostTitle: string;
  boostSubtitle: string;
  boostActionBtn: string;
  checkoutModalTitle: string;
  bankTransferHeading: string;
  bankNameLabel: string;
  bankBranchLabel: string;
  accountNameLabel: string;
  accountNumberLabel: string;
  copyLabel: string;
  copiedLabel: string;
  proceedWhatsAppBtn: string;

  // Account Dashboard
  accountTitle: string;
  mySubscriptionTitle: string;
  expiresOn: string;
  unlocksRemaining: string;
  interestsRemaining: string;
  tabOverview: string;
  tabRecommended: string;
  tabSaved: string;
  recommendedTitle: string;
  recommendedSubtitle: string;
  noRecommendedYet: string;
  savedTitle: string;
  noSavedYet: string;
  receivedInterests: string;
  sentInterests: string;
  noInterestsYet: string;
  expiryBannerSoon: string;
  expiryBannerExpired: string;
  renewWhatsAppBtn: string;

  // Legal & Footer
  privacyPolicyLink: string;
  termsLink: string;
  installAppBtn: string;
  footerTagline: string;
  footerRights: string;
  footerPrivacyNote: string;

  // Global Connection Mode & Mutual Requests
  sendConnectionRequestBtn: string;
  connectionRequestSentLabel: string;
  mutualRequestPendingNote: string;
  mutualRequestReceivedTitle: string;
  mutualRequestReceivedDesc: string;
  acceptRequestBtn: string;
  declineRequestBtn: string;
  mutualConnectedLabel: string;
  requestDeclinedLabel: string;
  requestLimitReached: string;
  requestsRemainingMsg: string;
  unlocksRemainingMsg: string;
  mutualContactLockedMessage: string;
  photoMutualUnlockHint: string;
  packagesMutualSubtitle: string;
  maxRequestsAllowedLabel: string;
  step3MutualTitle: string;
  step3MutualDesc: string;
  tabRequests: string;
  requestsTabTitle: string;
  requestsTabSubtitle: string;
  receivedRequestsTitle: string;
  sentRequestsTitle: string;
  statusPending: string;
  statusAccepted: string;
  statusDeclined: string;
  noReceivedRequestsYet: string;
  noSentRequestsYet: string;
  upgradeForMoreRequests: string;
  requestsLeftShort: string;
  connectionModeDirectBadge: string;
  connectionModeMutualBadge: string;
  checkoutIncludesUnlocks: string;
  checkoutIncludesRequests: string;

  // Marital Status, Children & Opposite-Gender Browsing
  fieldMaritalStatus: string;
  maritalStatusLabel: string;
  selectMaritalStatusPlaceholder: string;
  selectMaritalStatusError: string;
  maritalNeverMarried: string;
  maritalDivorced: string;
  maritalWidowed: string;
  maritalSeparated: string;
  filterMaritalStatus: string;
  allMaritalStatuses: string;
  fieldHasChildren: string;
  childrenLabel: string;
  yesOption: string;
  noOption: string;
  fieldChildrenCount: string;
  childrenCountPlaceholder: string;
  hasChildrenShort: string;
  noChildrenShort: string;
  showingOppositeBrides: string;
  showingOppositeGrooms: string;
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    navHome: 'Home',
    navProposals: 'Proposals',
    navPackages: 'Packages',
    navCreateProfile: 'Publish Profile',
    navMyProfile: 'Dashboard',
    navSignIn: 'Sign In',
    navSignOut: 'Sign Out',

    heroKicker: 'Private Sri Lankan Matrimonial Registry',
    heroTitle: 'Meaningful Sri Lankan proposals, presented with quiet dignity.',
    heroSubtitle:
      'Discover genuine individuals across all twenty-five districts in English, Sinhala, and Tamil. Real names remain strictly private—every public listing uses an anonymous Profile ID.',
    heroPrimaryCta: 'Browse Proposals',
    heroSecondaryCta: 'Publish Your Profile',
    heroMetricDirect: 'Anonymous User IDs',
    heroMetricDirectDesc: 'Real names are never shown publicly; only MLK Profile IDs appear.',
    heroMetricPrivacy: 'Photo Blur & Watermark',
    heroMetricPrivacyDesc: 'Watermarked WebP photos with one-click blur lock control.',
    heroMetricTrilingual: 'Three Languages',
    heroMetricTrilingualDesc: 'Switch effortlessly between English, Sinhala, and Tamil.',

    featuredHeading: 'Recent Proposals',
    featuredSubheading: 'Verified and active proposals from across Sri Lanka.',
    viewAllProposals: 'Explore All Proposals',
    howItWorksHeading: 'A Direct, Privacy-First Process',
    step1Title: '01. Simple Sign-In',
    step1Desc:
      'Sign in with one tap using Google, or register with your Sri Lankan phone number and a 4-to-6 digit PIN.',
    step2Title: '02. Publish Anonymously',
    step2Desc:
      'Receive a unique MLK Profile ID, upload watermarked WebP photos or a 15-second voice bio, and set blur privacy anytime.',
    step3Title: '03. Connect Directly',
    step3Desc:
      'Shortlist profiles and send interests for free, or transfer via bank & confirm on WhatsApp to unlock direct contacts.',
    reviewsHeading: 'Stories from Our Community',
    reviewsSubheading: 'Real reflections from individuals across Sri Lanka.',

    directoryTitle: 'Matrimonial Proposals',
    directorySubtitle: 'Filter by district, community, age, and profession across Sri Lanka.',
    filterGender: 'Looking For',
    genderAll: 'All Profiles',
    genderFemale: 'Brides (Female)',
    genderMale: 'Grooms (Male)',
    filterDistrict: 'District',
    allDistricts: 'All Districts',
    filterReligion: 'Religion',
    allReligions: 'All Religions',
    filterAgeMin: 'Min Age',
    filterAgeMax: 'Max Age',
    filterSearchPlaceholder: 'Search Profile ID (MLK-...), profession, or education...',
    resetFilters: 'Reset',
    resultsCount: 'proposals',
    noProfilesFound: 'No proposals match your selected filters.',
    noProfilesHint: 'Try broadening your age range, district, or education keywords.',
    loadMoreBtn: 'Load More Proposals',
    loadingMore: 'Loading...',

    yearsShort: 'yrs',
    verifiedLabel: 'Verified',
    featuredLabel: 'Featured',
    activeToday: 'Active today',
    activeYesterday: 'Active yesterday',
    activeDaysAgo: 'Active {n} days ago',
    activeWeekAgo: 'Active recently',
    photoPrivateLabel: 'Private Photograph',
    photoProtectedLabel: 'Photo Protected',
    noPhotoLabel: 'No Photo Uploaded',
    photoUnlockHint: 'Visible to subscribed members after unlock',
    roleBride: 'Bride',
    roleGroom: 'Groom',
    roleBrideOption: 'Bride (Female)',
    roleGroomOption: 'Groom (Male)',
    fieldGenderPrompt: 'Registering As (Bride / Groom)',
    selectGenderError: 'Please select Bride (Female) or Groom (Male) to continue.',
    viewProfile: 'View Profile',
    backToDirectory: 'Back to Proposals',
    profileCodeLabel: 'Profile ID',
    ageLabel: 'Age',
    heightLabel: 'Height',
    districtLabel: 'District',
    religionLabel: 'Religion',
    educationLabel: 'Education',
    professionLabel: 'Profession',
    aboutLabel: 'Personal Overview',
    voiceBioLabel: 'Voice Introduction',
    voiceBioLockedHint: 'Voice introduction unlocks together with private contact details.',
    contactSectionTitle: 'Direct Contact',
    contactLockedMessage:
      'Direct telephone numbers and blurred photographs are reserved for active Silver and Gold subscribers.',
    unlockContactBtn: 'Unlock Contact Number',
    upgradeToUnlockBtn: 'Upgrade Plan to Unlock',
    contactUnlockedLabel: 'Unlocked Contact Number',
    callNow: 'Call',
    chatOnWhatsApp: 'Message on WhatsApp',
    shareWhatsAppBtn: 'Share via WhatsApp',
    saveShortlistBtn: 'Save to Shortlist',
    savedShortlistBtn: 'Saved',
    sendInterestBtn: 'Express Interest',
    interestSentLabel: 'Interest Sent',
    interestLimitReached: 'Interest limit reached on your current plan.',
    ownProfileBadge: 'Your Live Profile',
    editMyProfileBtn: 'Edit Profile',
    gateSignInTitle: 'Sign In to View Full Proposal',
    gateSignInDesc:
      'Sign in and publish your own profile to view full biography, education, personal details, and voice introductions.',
    gateSignInBtn: 'Sign In / Register',
    gateCompleteProfileTitle: 'Complete Your Profile to View Full Details',
    gateCompleteProfileDesc:
      'Publish your anonymous MLK profile first to view full biographies, education, details, and voice introductions of other members.',
    gateCompleteProfileBtn: 'Complete My Profile',

    reportProfileBtn: 'Report Profile',
    reportModalTitle: 'Report This Profile',
    reportReasonLabel: 'Select a reason',
    reportReasonFake: 'Fake or misleading information',
    reportReasonInappropriate: 'Inappropriate photos or content',
    reportReasonScam: 'Scam or financial request',
    reportReasonMarried: 'Person is already married',
    reportNotePlaceholder: 'Additional details (optional)...',
    reportSubmitBtn: 'Submit Report',
    reportSuccessMsg: 'Report received. Our team will review this profile promptly.',

    createProfileTitle: 'Publish Your Profile',
    editProfileTitle: 'Edit Your Profile',
    createProfileSubtitle:
      'Complete your details below. Your anonymous MLK Profile ID goes live immediately.',
    instantLiveNotice:
      'Your real name is kept strictly private for internal verification only—never shown publicly.',
    fieldFullName: 'Full Name (Private — Internal Reference Only)',
    fieldFullNamePrivacyHint: 'Hidden from all public pages; visible only to you and site verification staff.',
    fieldAge: 'Age',
    fieldGender: 'Gender',
    fieldHeight: 'Height',
    fieldDistrict: 'District',
    fieldReligion: 'Religion',
    fieldEducation: 'Education',
    fieldProfession: 'Profession',
    fieldContactPhone: 'Contact Phone Number',
    fieldBio: 'About Yourself (Avoid writing your full name or phone here)',
    fieldPhotos: 'Profile Photographs (up to 4)',
    uploadPhotoBtn: 'Select Photograph',
    compressingPhoto: 'Watermarking & optimizing...',
    photoLimitNote: 'Automatically compressed to WebP (~50–150 KB) with subtle site watermark.',
    photoPrivacyTitle: 'Photograph Privacy',
    photoPrivacyPublic: 'Public Photographs',
    photoPrivacyPublicDesc: 'Visible clearly to all visitors browsing the directory.',
    photoPrivacyLocked: 'Blur / Hide My Photo',
    photoPrivacyLockedDesc:
      'Displayed with a frosted privacy blur and lock badge; unblurs automatically once unlocked or accepted.',
    voiceBioSectionTitle: 'Voice Introduction (Optional · Max 15 Seconds)',
    voiceBioSectionDesc: 'Record a brief 15-second voice note or upload a tiny audio clip.',
    recordVoiceBtn: 'Record Voice (Max 15s)',
    stopRecordingBtn: 'Stop Recording',
    uploadAudioBtn: 'Upload Audio File',
    removeVoiceBtn: 'Remove Voice Note',
    preferencesTitle: 'Partner Preferences (Optional)',
    preferencesSubtitle: 'Used to generate personalized "Recommended for You" matches on your dashboard.',
    prefAgeRange: 'Preferred Age Range',
    prefDistricts: 'Preferred Districts',
    prefReligion: 'Preferred Religion',
    prefEducation: 'Preferred Education Level',
    pauseProfileTitle: 'Pause / Hide My Profile',
    pauseProfileDesc: 'Temporarily hide your profile from public search results without deleting your data.',
    profilePausedBadge: 'Profile Paused (Hidden from Directory)',
    publishProfileBtn: 'Publish Profile Now',
    saveChangesBtn: 'Save Profile Changes',
    profileSavedSuccess: 'Your profile is now live in the directory.',

    authTitle: 'Welcome',
    authSubtitle: 'Sign in effortlessly with Google or your mobile number and PIN.',
    continueWithGoogle: 'Continue with Google',
    orUsePhonePin: 'Or use Phone Number & PIN',
    tabSignIn: 'Sign In',
    tabRegister: 'Create Account',
    phoneLabel: 'Sri Lankan Mobile Number',
    phonePlaceholder: '077 123 4567',
    pinLabel: '4 to 6 Digit PIN',
    pinPlaceholder: 'Enter 4–6 digits',
    pinHelper: 'No email verification or SMS wait required.',
    nameLabel: 'Your Name (Kept Private)',
    namePlaceholder: 'Full name',
    signInWithPhoneBtn: 'Sign In with PIN',
    createAccountBtn: 'Create Account',
    forgotPinWhatsApp: 'Forgot PIN? Contact WhatsApp Support',

    packagesTitle: 'Membership Packages',
    packagesSubtitle: 'Transparent packages activated promptly via bank transfer and WhatsApp slip confirmation.',
    currentPlanLabel: 'Current Plan',
    freeLabel: 'Free',
    daysValidity: 'days validity',
    contactUnlocksLabel: 'Direct contact unlocks',
    interestsAllowedLabel: 'Proposal interests',
    upgradePayWhatsApp: 'Upgrade / Pay via WhatsApp',
    activePlanBtn: 'Active Plan',
    whatsappPaymentNote:
      'Review bank transfer details, complete your deposit, and send your slip via WhatsApp with your Profile ID for rapid activation.',
    boostTitle: 'Boost Profile — 7 Days Featured',
    boostSubtitle:
      'Pin your anonymous Profile ID at the top of public search results with a subtle Featured badge for 7 full days.',
    boostActionBtn: 'Boost Profile via WhatsApp',
    checkoutModalTitle: 'Bank Transfer & WhatsApp Confirmation',
    bankTransferHeading: 'Step 1: Transfer to Bank Account',
    bankNameLabel: 'Bank',
    bankBranchLabel: 'Branch',
    accountNameLabel: 'Account Name',
    accountNumberLabel: 'Account Number',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    proceedWhatsAppBtn: 'Step 2: Send Slip via WhatsApp',

    accountTitle: 'Member Dashboard',
    mySubscriptionTitle: 'Membership Status',
    expiresOn: 'Valid until',
    unlocksRemaining: 'Contact unlocks remaining',
    interestsRemaining: 'Interests remaining',
    tabOverview: 'Overview',
    tabRecommended: 'Recommended for You',
    tabSaved: 'Saved Shortlist',
    recommendedTitle: 'Recommended for You',
    recommendedSubtitle: 'Active proposals matching your saved partner preferences.',
    noRecommendedYet: 'Set your Partner Preferences in Edit Profile to see personalized matches here.',
    savedTitle: 'Saved Proposals',
    noSavedYet: 'You have not shortlisted any proposals yet. Tap the bookmark icon on any profile to save it.',
    receivedInterests: 'Interests Received',
    sentInterests: 'Interests Sent',
    noInterestsYet: 'No proposal interests recorded yet.',
    expiryBannerSoon: 'Your {plan} package expires in {days} day(s) — Renew via WhatsApp',
    expiryBannerExpired: 'Your {plan} package has expired — Renew via WhatsApp',
    renewWhatsAppBtn: 'Renew via WhatsApp',

    privacyPolicyLink: 'Privacy Policy',
    termsLink: 'Terms & Conditions',
    installAppBtn: 'Install App',
    footerTagline:
      'A private, trilingual Sri Lankan matrimonial platform connecting sincere individuals across Sinhala, Tamil, and English communities.',
    footerRights: 'All rights reserved.',
    footerPrivacyNote: 'Anonymous MLK Profile IDs · Real names strictly private.',

    sendConnectionRequestBtn: 'Send Connection Request',
    connectionRequestSentLabel: 'Connection Request Sent',
    mutualRequestPendingNote:
      'Your request is pending. Phone number and protected photo will unlock automatically once this member accepts.',
    mutualRequestReceivedTitle: 'This member sent you a Connection Request',
    mutualRequestReceivedDesc:
      'Accepting reveals your phone numbers and protected photos to each other so you can connect directly.',
    acceptRequestBtn: 'Accept',
    declineRequestBtn: 'Decline',
    mutualConnectedLabel: 'Connection Accepted — Contact Details Unlocked',
    requestDeclinedLabel: 'Connection Request Declined',
    requestLimitReached:
      'You have used all connection requests for your current plan. Upgrade to send more.',
    requestsRemainingMsg: 'You have {x} of {y} requests remaining',
    unlocksRemainingMsg: 'You have {x} of {y} contact unlocks remaining',
    mutualContactLockedMessage:
      'Send a private Connection Request to this member. Their phone number and protected photo stay hidden until they accept.',
    photoMutualUnlockHint:
      'Protected photo reveals automatically once your connection request is accepted.',
    packagesMutualSubtitle:
      'Choose a membership to increase your Connection Request limit. Phone numbers and protected photos unlock automatically once your request is accepted.',
    maxRequestsAllowedLabel: 'Max Connection Requests',
    step3MutualTitle: '3. Request & Connect Mutually',
    step3MutualDesc:
      'Send a private connection request. Only when accepted do both members view each other’s phone number and connect via Call or WhatsApp.',
    tabRequests: 'Requests',
    requestsTabTitle: 'Connection Requests',
    requestsTabSubtitle:
      'Accept or decline incoming requests and track requests you have sent. Phone numbers and protected photos unlock automatically once accepted.',
    receivedRequestsTitle: 'Received Requests',
    sentRequestsTitle: 'Sent Requests',
    statusPending: 'Pending',
    statusAccepted: 'Accepted',
    statusDeclined: 'Declined',
    noReceivedRequestsYet: 'No incoming connection requests yet.',
    noSentRequestsYet: 'You have not sent any connection requests yet.',
    upgradeForMoreRequests: 'Upgrade for More Requests',
    requestsLeftShort: '{n} left',
    connectionModeDirectBadge: 'Direct Contact Unlock Mode',
    connectionModeMutualBadge: 'Mutual Request & Accept Mode',
    checkoutIncludesUnlocks: 'Includes up to {n} direct contact unlocks',
    checkoutIncludesRequests: 'Includes up to {n} connection requests',

    fieldMaritalStatus: 'Marital Status',
    maritalStatusLabel: 'Marital Status',
    selectMaritalStatusPlaceholder: 'Select Marital Status',
    selectMaritalStatusError: 'Please select your marital status to continue.',
    maritalNeverMarried: 'Never Married',
    maritalDivorced: 'Divorced',
    maritalWidowed: 'Widowed',
    maritalSeparated: 'Separated',
    filterMaritalStatus: 'Marital Status',
    allMaritalStatuses: 'All Marital Statuses',
    fieldHasChildren: 'Do you have children?',
    childrenLabel: 'Children',
    yesOption: 'Yes',
    noOption: 'No',
    fieldChildrenCount: 'Number of Children / Details (Optional)',
    childrenCountPlaceholder: 'e.g. 1 daughter, 2 children',
    hasChildrenShort: 'Has Children',
    noChildrenShort: 'No Children',
    showingOppositeBrides: 'Showing Brides (Female) for you',
    showingOppositeGrooms: 'Showing Grooms (Male) for you',
  },

  si: {
    navHome: 'මුල් පිටුව',
    navProposals: 'යෝජනා',
    navPackages: 'පැකේජ',
    navCreateProfile: 'යෝජනාවක් පළ කරන්න',
    navMyProfile: 'මගේ ගිණුම',
    navSignIn: 'පිවිසෙන්න',
    navSignOut: 'පිටවන්න',

    heroKicker: 'රහස්‍ය ශ්‍රී ලාංකික මංගල යෝජනා නාමාවලිය',
    heroTitle: 'ගෞරවනීය සහ රහස්‍ය ශ්‍රී ලාංකික මංගල යෝජනා.',
    heroSubtitle:
      'දිස්ත්‍රික්ක 25 පුරා සැබෑ යෝජනා සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් සොයන්න. ඔබේ සැබෑ නම කිසිවිටෙක ප්‍රසිද්ධ නොවේ — සෑම යෝජනාවක්ම MLK අංකයකින් පමණක් දිස්වේ.',
    heroPrimaryCta: 'යෝජනා බලන්න',
    heroSecondaryCta: 'යෝජනාවක් පළ කරන්න',
    heroMetricDirect: 'රහස්‍ය පරිශීලක අංක',
    heroMetricDirectDesc: 'සැබෑ නම් ප්‍රසිද්ධ නොවේ; MLK යෝජනා අංකය පමණක් දිස්වේ.',
    heroMetricPrivacy: 'ඡායාරූප ආරක්ෂාව',
    heroMetricPrivacyDesc: 'ජල සලකුණු සහ බොඳ කිරීමේ රහස්‍යතා පාලනය.',
    heroMetricTrilingual: 'ත්‍රිභාෂා පහසුකම',
    heroMetricTrilingualDesc: 'සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂා තුනෙන්ම ක්‍රියාත්මකයි.',

    featuredHeading: 'නවතම මංගල යෝජනා',
    featuredSubheading: 'ශ්‍රී ලංකාව පුරා තහවුරු කළ සහ සක්‍රිය යෝජනා.',
    viewAllProposals: 'සියලුම යෝජනා බලන්න',
    howItWorksHeading: 'සරල හා රහස්‍ය ක්‍රියාවලිය',
    step1Title: '01. පහසු පිවිසීම',
    step1Desc: 'Google ගිණුමෙන් හෝ ඔබේ දුරකථන අංකය සහ අංක 4–6ක PIN කේතයෙන් ලියාපදිංචි වන්න.',
    step2Title: '02. රහස්‍යව පළ කරන්න',
    step2Desc: 'MLK යෝජනා අංකයක් ලබාගෙන, ඡායාරූප රහස්‍යතාව සහ තත්පර 15ක හඬ හඳුන්වාදීමක් එක් කරන්න.',
    step3Title: '03. සෘජුවම සම්බන්ධ වන්න',
    step3Desc: 'යෝජනා සුරකින්න, නොමිලේ කැමැත්ත යවන්න, හෝ බැංකු තැන්පතුව WhatsApp කර දුරකථන අංක ලබාගන්න.',
    reviewsHeading: 'පරිශීලක අදහස්',
    reviewsSubheading: 'අපගේ සේවාව ලබාගත් පිරිසගේ අත්දැකීම්.',

    directoryTitle: 'මංගල යෝජනා නාමාවලිය',
    directorySubtitle: 'දිස්ත්‍රික්කය, ආගම, වයස සහ වෘත්තිය අනුව පෙරහන් කරන්න.',
    filterGender: 'සොයන්නේ',
    genderAll: 'සියල්ල',
    genderFemale: 'මනාලියන් (කාන්තා)',
    genderMale: 'මනාලයන් (පිරිමි)',
    filterDistrict: 'දිස්ත්‍රික්කය',
    allDistricts: 'සියලුම දිස්ත්‍රික්ක',
    filterReligion: 'ආගම',
    allReligions: 'සියලුම ආගම්',
    filterAgeMin: 'අවම වයස',
    filterAgeMax: 'උපරිම වයස',
    filterSearchPlaceholder: 'යෝජනා අංකය (MLK-...), වෘත්තිය හෝ අධ්‍යාපනය සොයන්න...',
    resetFilters: 'නැවත සකසන්න',
    resultsCount: 'යෝජනා',
    noProfilesFound: 'ඔබ තෝරාගත් නිර්ණායක වලට ගැළපෙන යෝජනා නොමැත.',
    noProfilesHint: 'වයස් සීමාව, දිස්ත්‍රික්කය හෝ සෙවුම් පද වෙනස් කර නැවත උත්සාහ කරන්න.',
    loadMoreBtn: 'තවත් යෝජනා පෙන්වන්න',
    loadingMore: 'පූරණය වෙමින්...',

    yearsShort: 'වයස',
    verifiedLabel: 'තහවුරු කළ',
    featuredLabel: 'විශේෂ',
    activeToday: 'අද සක්‍රියයි',
    activeYesterday: 'ඊයේ සක්‍රියයි',
    activeDaysAgo: 'දින {n}කට පෙර සක්‍රියයි',
    activeWeekAgo: 'මෑතකදී සක්‍රියයි',
    photoPrivateLabel: 'රහස්‍ය ඡායාරූපය',
    photoProtectedLabel: 'ඡායාරූපය සුරක්ෂිතයි',
    noPhotoLabel: 'ඡායාරූපයක් නැත',
    photoUnlockHint: 'පැකේජ හිමි සාමාජිකයින්ට විවෘත කළ පසු පෙනේ',
    roleBride: 'මනාලිය',
    roleGroom: 'මනාලයා',
    roleBrideOption: 'මනාලිය (ගැහැණු)',
    roleGroomOption: 'මනාලයා (පිරිමි)',
    fieldGenderPrompt: 'මනාලිය / මනාලයා තෝරන්න',
    selectGenderError: 'කරුණාකර මනාලිය (ගැහැණු) හෝ මනාලයා (පිරිමි) ලෙස තෝරන්න.',
    viewProfile: 'විස්තර බලන්න',
    backToDirectory: 'යෝජනා වෙත ආපසු',
    profileCodeLabel: 'යෝජනා අංකය',
    ageLabel: 'වයස',
    heightLabel: 'උස',
    districtLabel: 'දිස්ත්‍රික්කය',
    religionLabel: 'ආගම',
    educationLabel: 'අධ්‍යාපනය',
    professionLabel: 'වෘත්තිය',
    aboutLabel: 'පෞද්ගලික විස්තරය',
    voiceBioLabel: 'හඬ හඳුන්වාදීම',
    voiceBioLockedHint: 'රහස්‍ය හඬ හඳුන්වාදීම සම්බන්ධතා අංකය සමඟ විවෘත වේ.',
    contactSectionTitle: 'සෘජු සම්බන්ධතා අංකය',
    contactLockedMessage:
      'සෘජු දුරකථන අංක සහ රහස්‍ය ඡායාරූප බැලීමට Silver හෝ Gold පැකේජයක් සක්‍රිය කරන්න.',
    unlockContactBtn: 'දුරකථන අංකය විවෘත කරන්න',
    upgradeToUnlockBtn: 'විවෘත කිරීමට පැකේජයක් ගන්න',
    contactUnlockedLabel: 'විවෘත කළ දුරකථන අංකය',
    callNow: 'අමතන්න',
    chatOnWhatsApp: 'WhatsApp පණිවිඩයක් යවන්න',
    shareWhatsAppBtn: 'WhatsApp හරහා බෙදාගන්න',
    saveShortlistBtn: 'සුරකින්න',
    savedShortlistBtn: 'සුරැකිණි',
    sendInterestBtn: 'කැමැත්ත ප්‍රකාශ කරන්න',
    interestSentLabel: 'කැමැත්ත යවා ඇත',
    interestLimitReached: 'ඔබේ පැකේජයේ කැමැත්ත යැවීමේ සීමාව අවසන් වී ඇත.',
    ownProfileBadge: 'ඔබේ සජීවී යෝජනාව',
    editMyProfileBtn: 'විස්තර සංස්කරණය',
    gateSignInTitle: 'සම්පූර්ණ විස්තර බැලීමට පිවිසෙන්න',
    gateSignInDesc:
      'සම්පූර්ණ පෞද්ගලික විස්තරය, අධ්‍යාපනය සහ හඬ හඳුන්වාදීම බැලීමට පිවිස ඔබේ යෝජනාව සම්පූර්ණ කරන්න.',
    gateSignInBtn: 'පිවිසෙන්න / ලියාපදිංචි වන්න',
    gateCompleteProfileTitle: 'සම්පූර්ණ විස්තර බැලීමට ඔබේ යෝජනාව සම්පූර්ණ කරන්න',
    gateCompleteProfileDesc:
      'අනෙකුත් සාමාජිකයින්ගේ සම්පූර්ණ විස්තර, අධ්‍යාපන තොරතුරු සහ හඬ හඳුන්වාදීම බැලීමට පළමුව ඔබේ MLK යෝජනාව පළ කරන්න.',
    gateCompleteProfileBtn: 'මගේ යෝජනාව සම්පූර්ණ කරන්න',

    reportProfileBtn: 'පැමිණිලි කරන්න',
    reportModalTitle: 'මෙම යෝජනාව පැමිණිලි කරන්න',
    reportReasonLabel: 'හේතුව තෝරන්න',
    reportReasonFake: 'ව්‍යාජ හෝ නොමඟ යවන තොරතුරු',
    reportReasonInappropriate: 'නුසුදුසු ඡායාරූප හෝ විස්තර',
    reportReasonScam: 'වංචාකාරී හෝ මුදල් ඉල්ලීම්',
    reportReasonMarried: 'දැනටමත් විවාහක අයෙකි',
    reportNotePlaceholder: 'අමතර විස්තර (විකල්ප)...',
    reportSubmitBtn: 'පැමිණිල්ල යවන්න',
    reportSuccessMsg: 'ඔබේ පැමිණිල්ල ලැබුණි. අපගේ කණ්ඩායම ඉක්මනින් පරීක්ෂා කරනු ඇත.',

    createProfileTitle: 'ඔබේ යෝජනාව පළ කරන්න',
    editProfileTitle: 'ඔබේ යෝජනාව සංස්කරණය කරන්න',
    createProfileSubtitle: 'පහත තොරතුරු සම්පූර්ණ කරන්න. ඔබේ MLK යෝජනා අංකය එසැණින් සජීවී වේ.',
    instantLiveNotice: 'ඔබේ සැබෑ නම ප්‍රසිද්ධියේ කිසිවිටෙක නොපෙන්වයි; අභ්‍යන්තර තහවුරු කිරීමට පමණි.',
    fieldFullName: 'සම්පූර්ණ නම (රහස්‍යයි — ප්‍රසිද්ධ නොවේ)',
    fieldFullNamePrivacyHint: 'පොදු පිටු වල නොපෙන්වයි; පරිපාලන කණ්ඩායමට පමණි.',
    fieldAge: 'වයස',
    fieldGender: 'ස්ත්‍රී / පුරුෂ භාවය',
    fieldHeight: 'උස',
    fieldDistrict: 'දිස්ත්‍රික්කය',
    fieldReligion: 'ආගම',
    fieldEducation: 'අධ්‍යාපන සුදුසුකම්',
    fieldProfession: 'වෘත්තිය',
    fieldContactPhone: 'සම්බන්ධ කරගත හැකි දුරකථන අංකය',
    fieldBio: 'ඔබ පිළිබඳ කෙටි විස්තරයක් (නම හෝ දුරකථන අංකය මෙහි සඳහන් නොකරන්න)',
    fieldPhotos: 'ඡායාරූප (උපරිම 4ක්)',
    uploadPhotoBtn: 'ඡායාරූපයක් තෝරන්න',
    compressingPhoto: 'සැකසෙමින් පවතී...',
    photoLimitNote: 'ස්වයංක්‍රීයව WebP (~50–150 KB) සහ වෙබ් ජල සලකුණ සමඟ සැකසේ.',
    photoPrivacyTitle: 'ඡායාරූප රහස්‍යතාව',
    photoPrivacyPublic: 'ප්‍රසිද්ධ ඡායාරූප',
    photoPrivacyPublicDesc: 'සියලුම නරඹන්නන්ට පැහැදිලිව දිස්වේ.',
    photoPrivacyLocked: 'රහස්‍ය / බොඳ කළ ඡායාරූප',
    photoPrivacyLockedDesc:
      'මෘදු බොඳ ආවරණයක් සහ රහස්‍යතා අගුළක් සමඟ පෙන්වයි; අනුමත වූ පසු පැහැදිලිව දිස්වේ.',
    voiceBioSectionTitle: 'හඬ හඳුන්වාදීම (විකල්ප · උපරිම තත්පර 15)',
    voiceBioSectionDesc: 'තත්පර 15ක කෙටි හඬ පටයක් පටිගත කරන්න හෝ ගොනුවක් උඩුගත කරන්න.',
    recordVoiceBtn: 'හඬ පටිගත කරන්න (උපරිම 15s)',
    stopRecordingBtn: 'පටිගත කිරීම නවතන්න',
    uploadAudioBtn: 'හඬ ගොනුවක් තෝරන්න',
    removeVoiceBtn: 'හඬ පටය ඉවත් කරන්න',
    preferencesTitle: 'සහකරු / සහකාරිය පිළිබඳ කැමැත්ත (විකල්ප)',
    preferencesSubtitle: 'ඔබේ කැමැත්තට ගැලපෙන යෝජනා ස්වයංක්‍රීයව පෙන්වීමට මෙය උපකාරී වේ.',
    prefAgeRange: 'කැමති වයස් පරාසය',
    prefDistricts: 'කැමති දිස්ත්‍රික්ක',
    prefReligion: 'කැමති ආගම',
    prefEducation: 'කැමති අධ්‍යාපන මට්ටම',
    pauseProfileTitle: 'යෝජනාව තාවකාලිකව සඟවන්න',
    pauseProfileDesc: 'ගිණුම මකා නොදමා ප්‍රසිද්ධ නාමාවලියෙන් තාවකාලිකව ඉවත් කර තබන්න.',
    profilePausedBadge: 'යෝජනාව තාවකාලිකව සඟවා ඇත',
    publishProfileBtn: 'යෝජනාව දැන්ම පළ කරන්න',
    saveChangesBtn: 'වෙනස්කම් සුරකින්න',
    profileSavedSuccess: 'ඔබේ යෝජනාව සාර්ථකව සජීවී විය.',

    authTitle: 'ආයුබෝවන්',
    authSubtitle: 'Google ගිණුමෙන් හෝ ඔබේ දුරකථන අංකය සහ PIN කේතයෙන් පහසුවෙන් පිවිසෙන්න.',
    continueWithGoogle: 'Google මගින් පිවිසෙන්න',
    orUsePhonePin: 'නැතහොත් දුරකථන අංකය සහ PIN භාවිතා කරන්න',
    tabSignIn: 'පිවිසෙන්න',
    tabRegister: 'නව ගිණුමක්',
    phoneLabel: 'දුරකථන අංකය',
    phonePlaceholder: '077 123 4567',
    pinLabel: 'අංක 4 සිට 6 දක්වා PIN කේතය',
    pinPlaceholder: 'අංක 4–6ක් ඇතුළත් කරන්න',
    pinHelper: 'ඊමේල් තහවුරු කිරීමක් හෝ SMS OTP අවශ්‍ය නොවේ.',
    nameLabel: 'ඔබේ නම (රහස්‍යයි)',
    namePlaceholder: 'සම්පූර්ණ නම',
    signInWithPhoneBtn: 'PIN මගින් පිවිසෙන්න',
    createAccountBtn: 'ගිණුම සාදන්න',
    forgotPinWhatsApp: 'PIN අමතකද? WhatsApp සහාය අමතන්න',

    packagesTitle: 'සාමාජිකත්ව පැකේජ',
    packagesSubtitle: 'බැංකු තැන්පතුව WhatsApp මගින් තහවුරු කර ක්ෂණිකව සක්‍රිය කරගන්න.',
    currentPlanLabel: 'වත්මන් පැකේජය',
    freeLabel: 'නොමිලේ',
    daysValidity: 'දින වලංගු කාලය',
    contactUnlocksLabel: 'දුරකථන අංක විවෘත කිරීම්',
    interestsAllowedLabel: 'කැමැත්ත යැවීම්',
    upgradePayWhatsApp: 'WhatsApp මගින් ගෙවා සක්‍රිය කරන්න',
    activePlanBtn: 'සක්‍රිය පැකේජය',
    whatsappPaymentNote:
      'පළමුව බැංකු ගිණුමට මුදල් තැන්පත් කර, ඔබේ MLK අංකය සමඟ රිසිට්පත WhatsApp කරන්න.',
    boostTitle: 'යෝජනාව ඉහළින් පෙන්වන්න (දින 7 විශේෂ)',
    boostSubtitle: 'දින 7ක් පුරා ඔබේ යෝජනාව නාමාවලියේ ඉහළින්ම "විශේෂ" ලෙස ප්‍රදර්ශනය කරන්න.',
    boostActionBtn: 'WhatsApp හරහා Boost කරන්න',
    checkoutModalTitle: 'බැංකු තැන්පතු විස්තර සහ WhatsApp තහවුරු කිරීම',
    bankTransferHeading: 'පියවර 1: පහත බැංකු ගිණුමට තැන්පත් කරන්න',
    bankNameLabel: 'බැංකුව',
    bankBranchLabel: 'ශාඛාව',
    accountNameLabel: 'ගිණුම් හිමියා',
    accountNumberLabel: 'ගිණුම් අංකය',
    copyLabel: 'පිටපත් කරන්න',
    copiedLabel: 'පිටපත් විය',
    proceedWhatsAppBtn: 'පියවර 2: WhatsApp මගින් රිසිට්පත යවන්න',

    accountTitle: 'මගේ ගිණුම',
    mySubscriptionTitle: 'සාමාජිකත්ව තත්ත්වය',
    expiresOn: 'වලංගු කාලය',
    unlocksRemaining: 'ඉතිරි දුරකථන අංක විවෘත කිරීම්',
    interestsRemaining: 'ඉතිරි කැමැත්ත යැවීම්',
    tabOverview: 'සාරාංශය',
    tabRecommended: 'ඔබේ කැමැත්තට ගැලපෙන යෝජනා',
    tabSaved: 'සුරැකි යෝජනා',
    recommendedTitle: 'ඔබේ කැමැත්තට ගැලපෙන යෝජනා',
    recommendedSubtitle: 'ඔබ ඇතුළත් කළ සහකරු/සහකාරිය කැමැත්ත අනුව ගැළපෙන සක්‍රිය යෝජනා.',
    noRecommendedYet: 'ගැළපෙන යෝජනා දැකීමට ඔබේ පැතිකඩෙහි සහකරු කැමැත්ත සම්පූර්ණ කරන්න.',
    savedTitle: 'සුරැකි යෝජනා',
    noSavedYet: 'තවමත් කිසිදු යෝජනාවක් සුරැක නැත.',
    receivedInterests: 'ලැබුණු කැමැත්තන්',
    sentInterests: 'යැවූ කැමැත්තන්',
    noInterestsYet: 'තවමත් කිසිදු කැමැත්තක් සටහන් වී නොමැත.',
    expiryBannerSoon: 'ඔබේ {plan} පැකේජය දින {days}කින් අවසන් වේ — WhatsApp මගින් අලුත් කරන්න',
    expiryBannerExpired: 'ඔබේ {plan} පැකේජයේ කාලය අවසන් වී ඇත — WhatsApp මගින් අලුත් කරන්න',
    renewWhatsAppBtn: 'WhatsApp මගින් අලුත් කරන්න',

    privacyPolicyLink: 'රහස්‍යතා ප්‍රතිපත්තිය',
    termsLink: 'නියම සහ කොන්දේසි',
    installAppBtn: 'යෙදුම ස්ථාපනය',
    footerTagline: 'සිංහල, දෙමළ සහ ඉංග්‍රීසි ප්‍රජාවන් යා කරන විශ්වාසවන්ත හා රහස්‍ය ශ්‍රී ලාංකික මංගල යෝජනා වේදිකාව.',
    footerRights: 'සියලුම හිමිකම් ඇවිරිණි.',
    footerPrivacyNote: 'රහස්‍ය MLK යෝජනා අංක · සැබෑ නම් ප්‍රසිද්ධ නොවේ.',

    sendConnectionRequestBtn: 'සම්බන්ධතා ඉල්ලීමක් යවන්න',
    connectionRequestSentLabel: 'සම්බන්ධතා ඉල්ලීම යවා ඇත',
    mutualRequestPendingNote:
      'ඔබගේ ඉල්ලීම පොරොත්තු වෙමින් පවතී. අනෙක් පාර්ශ්වය පිළිගත් පසු දුරකථන අංකය සහ ආරක්ෂිත ඡායාරූපය ස්වයංක්‍රීයව දිස්වේ.',
    mutualRequestReceivedTitle: 'මෙම සාමාජිකයා ඔබට සම්බන්ධතා ඉල්ලීමක් එවා ඇත',
    mutualRequestReceivedDesc:
      'මෙය පිළිගැනීමෙන් දෙදෙනාටම එකිනෙකාගේ දුරකථන අංක සහ ආරක්ෂිත ඡායාරූප බැලීමට හැකිවේ.',
    acceptRequestBtn: 'පිළිගන්න',
    declineRequestBtn: 'ප්‍රතික්ෂේප කරන්න',
    mutualConnectedLabel: 'සම්බන්ධතාවය පිළිගෙන ඇත — දුරකථන අංකය විවෘතයි',
    requestDeclinedLabel: 'සම්බන්ධතා ඉල්ලීම ප්‍රතික්ෂේප කර ඇත',
    requestLimitReached:
      'ඔබගේ වත්මන් පැකේජයේ සම්බන්ධතා ඉල්ලීම් සීමාව අවසන් වී ඇත. වැඩි ඉල්ලීම් සඳහා පැකේජය උසස් කරන්න.',
    requestsRemainingMsg: 'ඔබට ඉල්ලීම් {y} න් {x} ක් ඉතිරිව ඇත',
    unlocksRemainingMsg: 'ඔබට දුරකථන අංක {y} න් {x} ක් විවෘත කිරීමට ඉතිරිව ඇත',
    mutualContactLockedMessage:
      'මෙම සාමාජිකයා වෙත රහස්‍ය සම්බන්ධතා ඉල්ලීමක් යවන්න. ඔවුන් පිළිගන්නා තුරු දුරකථන අංකය සහ ආරක්ෂිත ඡායාරූපය රහස්‍යව පවතී.',
    photoMutualUnlockHint:
      'ඔබගේ සම්බන්ධතා ඉල්ලීම පිළිගත් පසු ආරක්ෂිත ඡායාරූපය ස්වයංක්‍රීයව විවෘත වේ.',
    packagesMutualSubtitle:
      'ඔබට යැවිය හැකි සම්බන්ධතා ඉල්ලීම් ප්‍රමාණය වැඩි කර ගැනීමට පැකේජයක් තෝරන්න. ඉල්ලීම පිළිගත් විගස දුරකථන අංක ස්වයංක්‍රීයව විවෘත වේ.',
    maxRequestsAllowedLabel: 'උපරිම සම්බන්ධතා ඉල්ලීම්',
    step3MutualTitle: '3. ඉල්ලීම් යවා සම්බන්ධ වන්න',
    step3MutualDesc:
      'රහස්‍ය සම්බන්ධතා ඉල්ලීමක් යවන්න. අනෙක් පාර්ශ්වය පිළිගත් පසු පමණක් දෙදෙනාටම දුරකථන අංක දැක ඇමතුම් හෝ WhatsApp මගින් සම්බන්ධ විය හැක.',
    tabRequests: 'ඉල්ලීම්',
    requestsTabTitle: 'සම්බන්ධතා ඉල්ලීම්',
    requestsTabSubtitle:
      'ලැබුණු ඉල්ලීම් පිළිගැනීම හෝ ප්‍රතික්ෂේප කිරීම සහ ඔබ යැවූ ඉල්ලීම් මෙහිදී බලාගන්න. පිළිගත් විගස දුරකථන අංක විවෘත වේ.',
    receivedRequestsTitle: 'ලැබුණු ඉල්ලීම්',
    sentRequestsTitle: 'යැවූ ඉල්ලීම්',
    statusPending: 'පොරොත්තු',
    statusAccepted: 'පිළිගත්',
    statusDeclined: 'ප්‍රතික්ෂේපිත',
    noReceivedRequestsYet: 'තවම ලැබුණු සම්බන්ධතා ඉල්ලීම් නොමැත.',
    noSentRequestsYet: 'ඔබ තවම සම්බන්ධතා ඉල්ලීම් යවා නොමැත.',
    upgradeForMoreRequests: 'වැඩි ඉල්ලීම් සඳහා උසස් කරන්න',
    requestsLeftShort: '{n} ඉතිරි',
    connectionModeDirectBadge: 'සෘජු අංක විවෘත කිරීමේ ක්‍රමය',
    connectionModeMutualBadge: 'අන්‍යෝන්‍ය ඉල්ලීම් සහ පිළිගැනීමේ ක්‍රමය',
    checkoutIncludesUnlocks: 'සෘජු දුරකථන අංක {n} ක් දක්වා විවෘත කළ හැක',
    checkoutIncludesRequests: 'සම්බන්ධතා ඉල්ලීම් {n} ක් දක්වා යැවිය හැක',

    fieldMaritalStatus: 'විවාහක / අවිවාහක භාවය',
    maritalStatusLabel: 'විවාහක තත්ත්වය',
    selectMaritalStatusPlaceholder: 'විවාහක තත්ත්වය තෝරන්න',
    selectMaritalStatusError: 'කරුණාකර ඔබේ විවාහක / අවිවාහක තත්ත්වය තෝරන්න.',
    maritalNeverMarried: 'අවිවාහක',
    maritalDivorced: 'දික්කසාද',
    maritalWidowed: 'වැන්දඹු',
    maritalSeparated: 'වෙන්වී සිටින',
    filterMaritalStatus: 'විවාහක තත්ත්වය',
    allMaritalStatuses: 'සියලුම තත්ත්වයන්',
    fieldHasChildren: 'දරුවන් සිටීද?',
    childrenLabel: 'දරුවන්',
    yesOption: 'ඔව්',
    noOption: 'නැත',
    fieldChildrenCount: 'දරුවන් ගණන / විස්තර (විකල්ප)',
    childrenCountPlaceholder: 'උදා: දරුවන් 1, දියණියන් 2',
    hasChildrenShort: 'දරුවන් සිටී',
    noChildrenShort: 'දරුවන් නැත',
    showingOppositeBrides: 'ඔබ සඳහා මනාලියන් (කාන්තා) පමණක් පෙන්වයි',
    showingOppositeGrooms: 'ඔබ සඳහා මනාලයන් (පිරිමි) පමණක් පෙන්වයි',
  },

  ta: {
    navHome: 'முகப்பு',
    navProposals: 'வரன்கள்',
    navPackages: 'திட்டங்கள்',
    navCreateProfile: 'சுயவிவரம் பதிவிட',
    navMyProfile: 'என் கணக்கு',
    navSignIn: 'உள்நுழைக',
    navSignOut: 'வெளியேறு',

    heroKicker: 'தனியுரிமை இலங்கை திருமணப் பதிவு',
    heroTitle: 'கண்ணியமும் முழுத் தனியுரிமையும் கொண்ட இலங்கை திருமண வரன்கள்.',
    heroSubtitle:
      'இலங்கையின் 25 மாவட்டங்களிலிருந்தும் தமிழ், சிங்களம் மற்றும் ஆங்கிலத்தில் உண்மையான வரன்களைத் தேடுங்கள். உங்கள் உண்மையான பெயர் பொதுவில் காட்டப்படாது — MLK எண் மட்டுமே தோன்றும்.',
    heroPrimaryCta: 'வரன்களைப் பார்க்க',
    heroSecondaryCta: 'சுயவிவரம் பதிவிட',
    heroMetricDirect: 'அடையாள மறைப்பு எண்',
    heroMetricDirectDesc: 'உண்மையான பெயர்கள் பொதுவில் தோன்றாது; MLK எண் மட்டுமே.',
    heroMetricPrivacy: 'புகைப்படப் பாதுகாப்பு',
    heroMetricPrivacyDesc: 'நீர்க்குறி (Watermark) மற்றும் மங்கலாக்கும் தனியுரிமை.',
    heroMetricTrilingual: 'மும்மொழி அனுபவம்',
    heroMetricTrilingualDesc: 'தமிழ், சிங்களம் மற்றும் ஆங்கிலம் ஆகிய மூன்று மொழிகளிலும்.',

    featuredHeading: 'புதிய வரன்கள்',
    featuredSubheading: 'இலங்கை முழுவதும் சரிபார்க்கப்பட்ட மற்றும் செயலில் உள்ள வரன்கள்.',
    viewAllProposals: 'அனைத்து வரன்களையும் பார்க்க',
    howItWorksHeading: 'நேரடியான, பாதுகாப்பான செயல்முறை',
    step1Title: '01. எளிய உள்நுழைவு',
    step1Desc: 'Google கணக்கு அல்லது உங்கள் மொபைல் எண் மற்றும் 4–6 இலக்க PIN மூலம் இணையுங்கள்.',
    step2Title: '02. பாதுகாப்பான பதிவு',
    step2Desc: 'தனித்துவமான MLK எண்ணைப் பெற்று, புகைப்படத் தனியுரிமை மற்றும் 15 வினாடி குரல் அறிமுகத்தைச் சேர்க்கவும்.',
    step3Title: '03. நேரடித் தொடர்பு',
    step3Desc: 'வரன்களைச் சேமித்து விருப்பம் தெரிவிக்கவும், அல்லது வங்கிப் பரிமாற்றம் செய்து WhatsApp வழியாக எண்களைப் பெறவும்.',
    reviewsHeading: 'பயனர்களின் கருத்துக்கள்',
    reviewsSubheading: 'இலங்கை முழுவதும் எமது சேவையைப் பயன்படுத்தியவர்களின் அனுபவங்கள்.',

    directoryTitle: 'திருமண வரன்கள்',
    directorySubtitle: 'மாவட்டம், மதம், வயது மற்றும் தொழில் அடிப்படையில் தேடுங்கள்.',
    filterGender: 'தேடுவது',
    genderAll: 'அனைத்தும்',
    genderFemale: 'மணமகள் (பெண்)',
    genderMale: 'மணமகன் (ஆண்)',
    filterDistrict: 'மாவட்டம்',
    allDistricts: 'அனைத்து மாவட்டங்கள்',
    filterReligion: 'மதம்',
    allReligions: 'அனைத்து மதங்கள்',
    filterAgeMin: 'குறைந்த வயது',
    filterAgeMax: 'அதிக வயது',
    filterSearchPlaceholder: 'சுயவிவர எண் (MLK-...), தொழில் அல்லது கல்வி தேடுக...',
    resetFilters: 'மீட்டமை',
    resultsCount: 'வரன்கள்',
    noProfilesFound: 'நீங்கள் தேர்ந்தெடுத்த வடிகட்டிகளுக்குப் பொருத்தமான வரன்கள் இல்லை.',
    noProfilesHint: 'வயது வரம்பு, மாவட்டம் அல்லது தேடல் சொற்களை மாற்றி மீண்டும் முயற்சிக்கவும்.',
    loadMoreBtn: 'மேலும் வரன்களைக் காட்டு',
    loadingMore: 'ஏற்றுகிறது...',

    yearsShort: 'வயது',
    verifiedLabel: 'சரிபார்க்கப்பட்டது',
    featuredLabel: 'சிறப்பு',
    activeToday: 'இன்று செயலில்',
    activeYesterday: 'நேற்று செயலில்',
    activeDaysAgo: '{n} நாட்களுக்கு முன் செயலில்',
    activeWeekAgo: 'சமீபத்தில் செயலில்',
    photoPrivateLabel: 'தனிப்பட்ட புகைப்படம்',
    photoProtectedLabel: 'புகைப்படம் பாதுகாக்கப்பட்டது',
    noPhotoLabel: 'புகைப்படம் இல்லை',
    photoUnlockHint: 'கட்டண உறுப்பினர்கள் திறந்த பிறகு தெளிவாகத் தெரியும்',
    roleBride: 'மணமகள்',
    roleGroom: 'மணமகன்',
    roleBrideOption: 'மணமகள் (பெண்)',
    roleGroomOption: 'மணமகன் (ஆண்)',
    fieldGenderPrompt: 'மணமகள் / மணமகன் தேர்வு',
    selectGenderError: 'தொடர மணமகள் (பெண்) அல்லது மணமகன் (ஆண்) என்பதைத் தேர்ந்தெடுக்கவும்.',
    viewProfile: 'விவரம் பார்க்க',
    backToDirectory: 'வரன்களுக்குத் திரும்பு',
    profileCodeLabel: 'சுயவிவர எண்',
    ageLabel: 'வயது',
    heightLabel: 'உயரம்',
    districtLabel: 'மாவட்டம்',
    religionLabel: 'மதம்',
    educationLabel: 'கல்வி',
    professionLabel: 'தொழில்',
    aboutLabel: 'தனிப்பட்ட அறிமுகம்',
    voiceBioLabel: 'குரல் அறிமுகம்',
    voiceBioLockedHint: 'தனிப்பட்ட குரல் அறிமுகம் தொடர்பு எண்ணுடன் திறக்கப்படும்.',
    contactSectionTitle: 'நேரடித் தொடர்பு',
    contactLockedMessage:
      'நேரடித் தொலைபேசி எண்கள் மற்றும் பூட்டிய புகைப்படங்களைப் பார்க்க Silver அல்லது Gold திட்டத்தை இயக்கவும்.',
    unlockContactBtn: 'தொலைபேசி எண்ணைத் திறக்கவும்',
    upgradeToUnlockBtn: 'திறக்க திட்டத்தை மேம்படுத்தவும்',
    contactUnlockedLabel: 'திறக்கப்பட்ட தொலைபேசி எண்',
    callNow: 'அழைக்க',
    chatOnWhatsApp: 'WhatsApp செய்தி',
    shareWhatsAppBtn: 'WhatsApp-இல் பகிர்',
    saveShortlistBtn: 'சேமி',
    savedShortlistBtn: 'சேமிக்கப்பட்டது',
    sendInterestBtn: 'விருப்பம் தெரிவிக்க',
    interestSentLabel: 'விருப்பம் அனுப்பப்பட்டது',
    interestLimitReached: 'உங்கள் தற்போதைய திட்டத்தின் விருப்ப வரம்பு நிறைவடைந்துள்ளது.',
    ownProfileBadge: 'உங்கள் நேரலை சுயவிவரம்',
    editMyProfileBtn: 'திருத்தவும்',
    gateSignInTitle: 'முழு விவரங்களைப் பார்க்க உள்நுழையவும்',
    gateSignInDesc:
      'முழு அறிமுகம், கல்வி, தனிப்பட்ட விவரங்கள் மற்றும் குரல் அறிமுகத்தைப் பார்க்க உள்நுழைந்து உங்கள் சுயவிவரத்தை நிறைவு செய்யவும்.',
    gateSignInBtn: 'உள்நுழைக / பதிவு செய்க',
    gateCompleteProfileTitle: 'முழு விவரங்களைப் பார்க்க உங்கள் சுயவிவரத்தை நிறைவு செய்யவும்',
    gateCompleteProfileDesc:
      'மற்ற உறுப்பினர்களின் முழு சுயவிவரம், கல்வி விவரங்கள் மற்றும் குரல் அறிமுகத்தைப் பார்க்க முதலில் உங்கள் MLK சுயவிவரத்தைப் பதிவிடுங்கள்.',
    gateCompleteProfileBtn: 'என் சுயவிவரத்தை நிறைவு செய்க',

    reportProfileBtn: 'புகார் செய்',
    reportModalTitle: 'இந்த சுயவிவரத்தைப் புகார் செய்',
    reportReasonLabel: 'காரணத்தைத் தேர்ந்தெடுக்கவும்',
    reportReasonFake: 'போலியான அல்லது தவறான தகவல்',
    reportReasonInappropriate: 'பொருத்தமற்ற புகைப்படம் அல்லது உள்ளடக்கம்',
    reportReasonScam: 'மோசடி அல்லது பணம் கோருதல்',
    reportReasonMarried: 'ஏற்கனவே திருமணமானவர்',
    reportNotePlaceholder: 'கூடுதல் விவரங்கள் (விருப்பம்)...',
    reportSubmitBtn: 'புகாரை அனுப்பு',
    reportSuccessMsg: 'உங்கள் புகார் பெறப்பட்டது. எங்கள் குழு விரைவில் பரிசீலிக்கும்.',

    createProfileTitle: 'உங்கள் சுயவிவரத்தைப் பதிவிடுங்கள்',
    editProfileTitle: 'சுயவிவரத்தைத் திருத்துங்கள்',
    createProfileSubtitle: 'கீழே உள்ள விவரங்களை நிரப்பவும். உங்கள் MLK எண் உடனடியாக நேரலையில் தோன்றும்.',
    instantLiveNotice: 'உங்கள் உண்மையான பெயர் பொதுவில் காட்டப்படாது; உள் சரிபார்ப்புக்கு மட்டுமே.',
    fieldFullName: 'முழுப் பெயர் (தனிப்பட்டது — பொதுவில் காட்டப்படாது)',
    fieldFullNamePrivacyHint: 'பொதுப் பக்கங்களில் மறைக்கப்படும்; நிர்வாக சரிபார்ப்புக்கு மட்டுமே.',
    fieldAge: 'வயது',
    fieldGender: 'பாலினம்',
    fieldHeight: 'உயரம்',
    fieldDistrict: 'மாவட்டம்',
    fieldReligion: 'மதம்',
    fieldEducation: 'கல்வித் தகுதி',
    fieldProfession: 'தொழில்',
    fieldContactPhone: 'தொடர்பு தொலைபேசி எண்',
    fieldBio: 'உங்களைப் பற்றி (முழுப் பெயர் அல்லது தொலைபேசி எண்ணை இங்கு எழுத வேண்டாம்)',
    fieldPhotos: 'புகைப்படங்கள் (அதிகபட்சம் 4)',
    uploadPhotoBtn: 'புகைப்படம் தேர்ந்தெடுக்கவும்',
    compressingPhoto: 'சுருக்கி பதிவேற்றுகிறது...',
    photoLimitNote: 'தானாகவே WebP (~50–150 KB) மற்றும் தள நீர்க்குறியுடன் சுருக்கப்படும்.',
    photoPrivacyTitle: 'புகைப்படத் தனியுரிமை',
    photoPrivacyPublic: 'பொதுப் புகைப்படங்கள்',
    photoPrivacyPublicDesc: 'அனைத்து பார்வையாளர்களுக்கும் தெளிவாகத் தெரியும்.',
    photoPrivacyLocked: 'தனிப்பட்ட / மங்கலான புகைப்படங்கள்',
    photoPrivacyLockedDesc:
      'மங்கலான தனியுரிமை திரையுடன் காட்டப்படும்; அனுமதிக்கப்பட்டவுடன் தானாகத் தெளிவாகும்.',
    voiceBioSectionTitle: 'குரல் அறிமுகம் (விருப்பம் · அதிகபட்சம் 15 வினாடிகள்)',
    voiceBioSectionDesc: '15 வினாடி குரல் அறிமுகத்தைப் பதிவு செய்யவும் அல்லது ஆடியோ கோப்பைப் பதிவேற்றவும்.',
    recordVoiceBtn: 'குரல் பதிவு (15s)',
    stopRecordingBtn: 'பதிவை நிறுத்து',
    uploadAudioBtn: 'ஆடியோ கோப்பைத் தேர்ந்தெடு',
    removeVoiceBtn: 'குரல் பதிவை நீக்கு',
    preferencesTitle: 'துணை விருப்பங்கள் (விருப்பம்)',
    preferencesSubtitle: 'உங்கள் கணக்கில் பொருத்தமான வரன்களைப் பரிந்துரைக்க உதவும்.',
    prefAgeRange: 'விரும்பும் வயது வரம்பு',
    prefDistricts: 'விரும்பும் மாவட்டங்கள்',
    prefReligion: 'விரும்பும் மதம்',
    prefEducation: 'விரும்பும் கல்வித் தகுதி',
    pauseProfileTitle: 'சுயவிவரத்தைத் தற்காலிகமாக மறை',
    pauseProfileDesc: 'தரவை நீக்காமல் பொதுத் தேடலிலிருந்து உங்கள் சுயவிவரத்தைத் தற்காலிகமாக மறைக்கவும்.',
    profilePausedBadge: 'சுயவிவரம் தற்காலிகமாக மறைக்கப்பட்டுள்ளது',
    publishProfileBtn: 'இப்போதே வெளியிடுங்கள்',
    saveChangesBtn: 'மாற்றங்களைச் சேமி',
    profileSavedSuccess: 'உங்கள் சுயவிவரம் வெற்றிகரமாக நேரலையில் வெளியிடப்பட்டது.',

    authTitle: 'வரவேற்கிறோம்',
    authSubtitle: 'Google கணக்கு அல்லது உங்கள் மொபைல் எண் மற்றும் PIN மூலம் எளிதாக உள்நுழையுங்கள்.',
    continueWithGoogle: 'Google மூலம் தொடரவும்',
    orUsePhonePin: 'அல்லது தொலைபேசி எண் & PIN',
    tabSignIn: 'உள்நுழைக',
    tabRegister: 'கணக்கு உருவாக்க',
    phoneLabel: 'இலங்கை மொபைல் எண்',
    phonePlaceholder: '077 123 4567',
    pinLabel: '4 முதல் 6 இலக்க PIN',
    pinPlaceholder: '4–6 இலக்கங்களை உள்ளிடவும்',
    pinHelper: 'மின்னஞ்சல் சரிபார்ப்பு அல்லது SMS OTP தேவையில்லை.',
    nameLabel: 'உங்கள் பெயர் (தனிப்பட்டது)',
    namePlaceholder: 'முழுப் பெயர்',
    signInWithPhoneBtn: 'PIN மூலம் உள்நுழைக',
    createAccountBtn: 'கணக்கு உருவாக்கவும்',
    forgotPinWhatsApp: 'PIN மறந்துவிட்டதா? WhatsApp உதவிக்குத் தொடர்பு கொள்ளவும்',

    packagesTitle: 'உறுப்பினர் திட்டங்கள்',
    packagesSubtitle: 'வங்கிப் பரிமாற்றம் செய்து WhatsApp வழியாக ரசீதை அனுப்பி விரைவாக இயக்கவும்.',
    currentPlanLabel: 'தற்போதைய திட்டம்',
    freeLabel: 'இலவசம்',
    daysValidity: 'நாட்கள் செல்லுபடியாகும்',
    contactUnlocksLabel: 'நேரடித் தொடர்பு திறப்புகள்',
    interestsAllowedLabel: 'விருப்ப அறிவிப்புகள்',
    upgradePayWhatsApp: 'WhatsApp மூலம் செலுத்தி மேம்படுத்தவும்',
    activePlanBtn: 'செயலில் உள்ள திட்டம்',
    whatsappPaymentNote:
      'வங்கி விவரங்களைப் பார்த்து தொகையைச் செலுத்தி, உங்கள் MLK எண்ணுடன் WhatsApp வழியாக ரசீதை அனுப்பவும்.',
    boostTitle: 'சுயவிவரத்தை உயர்த்து (7 நாட்கள் சிறப்பு)',
    boostSubtitle: '7 நாட்களுக்கு உங்கள் MLK சுயவிவரத்தைத் தேடல் முடிவுகளின் மேல் பகுதியில் சிறப்பு அடையாளத்துடன் காட்டுங்கள்.',
    boostActionBtn: 'WhatsApp வழியாக Boost செய்',
    checkoutModalTitle: 'வங்கிப் பரிமாற்றம் & WhatsApp உறுதிப்படுத்தல்',
    bankTransferHeading: 'படி 1: வங்கிக் கணக்கிற்குப் பரிமாற்றம் செய்யவும்',
    bankNameLabel: 'வங்கி',
    bankBranchLabel: 'கிளை',
    accountNameLabel: 'கணக்குப் பெயர்',
    accountNumberLabel: 'கணக்கு எண்',
    copyLabel: 'நகலெடு',
    copiedLabel: 'நகலெடுக்கப்பட்டது',
    proceedWhatsAppBtn: 'படி 2: WhatsApp-இல் ரசீதை அனுப்பு',

    accountTitle: 'உறுப்பினர் கட்டுப்பாட்டகம்',
    mySubscriptionTitle: 'உறுப்பினர் நிலை',
    expiresOn: 'காலாவதி தேதி',
    unlocksRemaining: 'மீதமுள்ள தொடர்பு திறப்புகள்',
    interestsRemaining: 'மீதமுள்ள விருப்பங்கள்',
    tabOverview: 'சுருக்கம்',
    tabRecommended: 'உங்களுக்கான பரிந்துரைகள்',
    tabSaved: 'சேமிக்கப்பட்டவை',
    recommendedTitle: 'உங்களுக்கான பரிந்துரைகள்',
    recommendedSubtitle: 'உங்கள் துணை விருப்பங்களுடன் பொருந்தும் செயலில் உள்ள வரன்கள்.',
    noRecommendedYet: 'பரிந்துரைகளைப் பார்க்க உங்கள் சுயவிவரத்தில் துணை விருப்பங்களை அமைக்கவும்.',
    savedTitle: 'சேமிக்கப்பட்ட வரன்கள்',
    noSavedYet: 'நீங்கள் இன்னும் எந்த வரனையும் சேமிக்கவில்லை.',
    receivedInterests: 'பெறப்பட்ட விருப்பங்கள்',
    sentInterests: 'அனுப்பப்பட்ட விருப்பங்கள்',
    noInterestsYet: 'இதுவரை விருப்பங்கள் எதுவும் இல்லை.',
    expiryBannerSoon: 'உங்கள் {plan} திட்டம் {days} நாளில் காலாவதியாகிறது — WhatsApp மூலம் புதுப்பிக்கவும்',
    expiryBannerExpired: 'உங்கள் {plan} திட்டம் காலாவதியானது — WhatsApp மூலம் புதுப்பிக்கவும்',
    renewWhatsAppBtn: 'WhatsApp மூலம் புதுப்பி',

    privacyPolicyLink: 'தனியுரிமைக் கொள்கை',
    termsLink: 'விதிமுறைகள் & நிபந்தனைகள்',
    installAppBtn: 'செயலியை நிறுவு',
    footerTagline: 'தமிழ், சிங்களம் மற்றும் ஆங்கில சமூகங்களை இணைக்கும் பாதுகாப்பான இலங்கை திருமணத் தளம்.',
    footerRights: 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
    footerPrivacyNote: 'அடையாள மறைப்பு MLK எண்கள் · உண்மையான பெயர்கள் தனிப்பட்டவை.',

    sendConnectionRequestBtn: 'இணைப்பு கோரிக்கை அனுப்பவும்',
    connectionRequestSentLabel: 'இணைப்பு கோரிக்கை அனுப்பப்பட்டது',
    mutualRequestPendingNote:
      'உங்கள் கோரிக்கை நிலுவையில் உள்ளது. அவர்கள் ஏற்றுக்கொண்டவுடன் தொலைபேசி எண் மற்றும் பாதுகாக்கப்பட்ட புகைப்படம் தானாக திறக்கும்.',
    mutualRequestReceivedTitle: 'இந்த உறுப்பினர் உங்களுக்கு இணைப்பு கோரிக்கை அனுப்பியுள்ளார்',
    mutualRequestReceivedDesc:
      'ஏற்றுக்கொண்டால் இருவரும் ஒருவரின் தொலைபேசி எண் மற்றும் பாதுகாக்கப்பட்ட புகைப்படங்களைப் பார்க்க முடியும்.',
    acceptRequestBtn: 'ஏற்றுக்கொள்',
    declineRequestBtn: 'நிராகரி',
    mutualConnectedLabel: 'இணைப்பு ஏற்றுக்கொள்ளப்பட்டது — தொடர்பு விவரம் திறக்கப்பட்டது',
    requestDeclinedLabel: 'இணைப்பு கோரிக்கை நிராகரிக்கப்பட்டது',
    requestLimitReached:
      'உங்கள் தற்போதைய திட்டத்தின் இணைப்பு கோரிக்கை வரம்பு நிறைவடைந்துள்ளது. மேலும் அனுப்ப திட்டத்தை மேம்படுத்தவும்.',
    requestsRemainingMsg: 'உங்களுக்கு {y} இல் {x} கோரிக்கைகள் மீதமுள்ளன',
    unlocksRemainingMsg: 'உங்களுக்கு {y} இல் {x} தொடர்பு திறப்புகள் மீதமுள்ளன',
    mutualContactLockedMessage:
      'இந்த உறுப்பினருக்கு தனிப்பட்ட இணைப்பு கோரிக்கை அனுப்பவும். அவர்கள் ஏற்றுக்கொள்ளும் வரை தொலைபேசி எண் மற்றும் பாதுகாக்கப்பட்ட புகைப்படம் மறைக்கப்பட்டிருக்கும்.',
    photoMutualUnlockHint:
      'உங்கள் இணைப்பு கோரிக்கை ஏற்றுக்கொள்ளப்பட்டவுடன் பாதுகாக்கப்பட்ட புகைப்படம் தானாகத் திறக்கும்.',
    packagesMutualSubtitle:
      'உங்கள் இணைப்பு கோரிக்கை வரம்பை அதிகரிக்க உறுப்பினர் திட்டத்தைத் தேர்வுசெய்க. கோரிக்கை ஏற்றுக்கொள்ளப்பட்டவுடன் தொலைபேசி எண்கள் தானாகத் திறக்கும்.',
    maxRequestsAllowedLabel: 'அதிகபட்ச இணைப்பு கோரிக்கைகள்',
    step3MutualTitle: '3. கோரிக்கை அனுப்பி பரஸ்பரம் இணையுங்கள்',
    step3MutualDesc:
      'தனிப்பட்ட இணைப்பு கோரிக்கை அனுப்பவும். ஏற்றுக்கொள்ளப்பட்ட பின்னரே இருவரும் தொலைபேசி எண்களைப் பார்த்து அழைப்பு அல்லது WhatsApp மூலம் தொடர்பு கொள்ளலாம்.',
    tabRequests: 'கோரிக்கைகள்',
    requestsTabTitle: 'இணைப்பு கோரிக்கைகள்',
    requestsTabSubtitle:
      'வந்த கோரிக்கைகளை ஏற்கவும் அல்லது நிராகரிக்கவும்; அனுப்பிய கோரிக்கைகளின் நிலையைக் கண்காணிக்கவும். ஏற்றுக்கொள்ளப்பட்டவுடன் தொலைபேசி எண்கள் திறக்கும்.',
    receivedRequestsTitle: 'பெறப்பட்ட கோரிக்கைகள்',
    sentRequestsTitle: 'அனுப்பிய கோரிக்கைகள்',
    statusPending: 'நிலுவையில்',
    statusAccepted: 'ஏற்றுக்கொள்ளப்பட்டது',
    statusDeclined: 'நிராகரிக்கப்பட்டது',
    noReceivedRequestsYet: 'இதுவரை வந்த இணைப்பு கோரிக்கைகள் இல்லை.',
    noSentRequestsYet: 'நீங்கள் இதுவரை இணைப்பு கோரிக்கைகள் அனுப்பவில்லை.',
    upgradeForMoreRequests: 'மேலும் கோரிக்கைகளுக்கு மேம்படுத்தவும்',
    requestsLeftShort: '{n} மீதம்',
    connectionModeDirectBadge: 'நேரடி தொடர்பு திறப்பு முறை',
    connectionModeMutualBadge: 'பரஸ்பர கோரிக்கை & ஏற்பு முறை',
    checkoutIncludesUnlocks: '{n} நேரடி தொடர்பு திறப்புகள் வரை அடங்கும்',
    checkoutIncludesRequests: '{n} இணைப்பு கோரிக்கைகள் வரை அடங்கும்',

    fieldMaritalStatus: 'திருமண நிலை',
    maritalStatusLabel: 'திருமண நிலை',
    selectMaritalStatusPlaceholder: 'திருமண நிலையைத் தேர்ந்தெடுக்கவும்',
    selectMaritalStatusError: 'தொடர உங்கள் திருமண நிலையைத் தேர்ந்தெடுக்கவும்.',
    maritalNeverMarried: 'திருமணமாகாதவர்',
    maritalDivorced: 'விவாகரத்து பெற்றவர்',
    maritalWidowed: 'விதவை',
    maritalSeparated: 'பிரிந்திருப்பவர்',
    filterMaritalStatus: 'திருமண நிலை',
    allMaritalStatuses: 'அனைத்து திருமண நிலைகளும்',
    fieldHasChildren: 'குழந்தைகள் உள்ளார்களா?',
    childrenLabel: 'குழந்தைகள்',
    yesOption: 'ஆம்',
    noOption: 'இல்லை',
    fieldChildrenCount: 'குழந்தைகளின் எண்ணிக்கை / விவரம் (விருப்பம்)',
    childrenCountPlaceholder: 'எ.கா: 1 குழந்தை, 2 குழந்தைகள்',
    hasChildrenShort: 'குழந்தைகள் உள்ளனர்',
    noChildrenShort: 'குழந்தைகள் இல்லை',
    showingOppositeBrides: 'உங்களுக்காக மணமகள் (பெண்) வரன்கள் மட்டும் காட்டப்படுகின்றன',
    showingOppositeGrooms: 'உங்களுக்காக மணமகன் (ஆண்) வரன்கள் மட்டும் காட்டப்படுகின்றன',
  },
};
