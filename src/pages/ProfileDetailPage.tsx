import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Lock,
  Phone,
  MessageCircle,
  Heart,
  Check,
  Edit3,
  Unlock,
  BadgeCheck,
  Bookmark,
  Share2,
  Flag,
  Volume2,
  X,
} from 'lucide-react';
import {
  buildWhatsAppShareUrl,
  buildWhatsAppUrl,
  db,
  formatLastActive,
  isProfileFeatured,
  isProfilePhotoBlurred,
} from '../lib/firebase';
import { cacheProfile, getCachedProfile } from '../lib/profileCache';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useAuth } from '../contexts/AuthContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { HERO_COUPLE_IMAGE } from '../data/constants';
import { MatrimonialProfile, ReportReason } from '../types';
import { GenderRoleBadge } from '../components/GenderRoleBadge';
import { ProfileImage } from '../components/ProfileImage';
import { ProfileDetailSkeleton } from '../components/Skeletons';

interface ProfileLocationState {
  prefetchedProfile?: MatrimonialProfile;
}

export const ProfileDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { siteSettings } = useSiteConfig();
  const {
    firebaseUser,
    userRecord,
    myProfile,
    isStaff,
    hasActivePaidPlan,
    unlockProfileContact,
    sendInterest,
    toggleSavedProfile,
  } = useAuth();

  const prefetchedFromRoute = (location.state as ProfileLocationState | null)?.prefetchedProfile;

  // Instant zero-wait initial profile from Router navigation state, in-memory cache, or own profile
  const resolveInstantProfile = (): MatrimonialProfile | null => {
    if (prefetchedFromRoute && prefetchedFromRoute.id === id) return prefetchedFromRoute;
    const cached = getCachedProfile(id);
    if (cached) return cached;
    if (myProfile && myProfile.id === id) return myProfile;
    return null;
  };

  const [profile, setProfile] = useState<MatrimonialProfile | null>(resolveInstantProfile);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(() => !resolveInstantProfile());

  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(0);
  const [actionMsg, setActionMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busyUnlock, setBusyUnlock] = useState(false);
  const [busyInterest, setBusyInterest] = useState(false);
  const [interestSentLocal, setInterestSentLocal] = useState(false);

  // Report Profile Modal state
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('fake_info');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportDone, setReportDone] = useState(false);

  // Parallel background refresh (Profile doc + Interest check via Promise.all — zero sequential waterfalls)
  useEffect(() => {
    if (!id) return;
    let active = true;

    const instant = resolveInstantProfile();
    if (instant) {
      setProfile(instant);
      setLoadingProfile(false);
    } else {
      setProfile(null);
      setLoadingProfile(true);
    }
    setSelectedPhotoIdx(0);

    const profilePromise = getDoc(doc(db, 'profiles', id)).catch(() => null);
    const interestPromise = firebaseUser
      ? getDocs(
          query(
            collection(db, 'interests'),
            where('fromUid', '==', firebaseUser.uid),
            where('toProfileId', '==', id),
            limit(1)
          )
        ).catch(() => null)
      : Promise.resolve(null);

    Promise.all([profilePromise, interestPromise])
      .then(([profileSnap, interestSnap]) => {
        if (!active) return;

        if (profileSnap && profileSnap.exists()) {
          const freshProfile: MatrimonialProfile = {
            id: profileSnap.id,
            ...(profileSnap.data() as Omit<MatrimonialProfile, 'id'>),
          };
          cacheProfile(freshProfile);
          setProfile(freshProfile);
        }

        if (interestSnap && !interestSnap.empty) {
          setInterestSentLocal(true);
        } else {
          setInterestSentLocal(false);
        }
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });

    return () => {
      active = false;
    };
  }, [id, firebaseUser?.uid]);

  // Dynamic OpenGraph & Twitter Cards (STRICTLY anonymous Profile ID — never real name or blurred private photo)
  useDocumentMeta({
    title: profile
      ? `${profile.profileCode} · ${profile.age} ${t.yearsShort} · ${profile.district} — ${siteSettings.siteName}`
      : `${t.directoryTitle} — ${siteSettings.siteName}`,
    description: profile
      ? `${profile.profileCode}: ${profile.age} yrs, ${profile.district}, ${profile.religion}, ${profile.profession} (${profile.education}).`
      : t.directorySubtitle,
    image:
      profile && !isProfilePhotoBlurred(profile) && profile.photos?.[0]
        ? profile.photos[0]
        : HERO_COUPLE_IMAGE,
  });

  if (!profile && loadingProfile) {
    return <ProfileDetailSkeleton />;
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
          Proposal not found
        </h1>
        <Link
          to="/proposals"
          className="mt-6 inline-flex items-center gap-2 bg-[#6B1D2F] px-5 py-2.5 text-xs font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.backToDirectory}</span>
        </Link>
      </div>
    );
  }

  const isOwnProfile = Boolean(firebaseUser && profile.uid === firebaseUser.uid);
  const isUnlocked = Boolean(
    isOwnProfile || isStaff || userRecord?.unlockedProfileIds?.includes(profile.id)
  );
  // User-Controlled Blur ONLY: photo renders clearly unless the profile owner enabled Blur / Hide My Photo
  const shouldBlurPhotos = isProfilePhotoBlurred(profile) && !isUnlocked;
  // Access Gating: logged-out or incomplete-profile users see only preview fields (User ID, Age, District, basic Profession, Photo)
  const canViewFullDetails = Boolean(
    isOwnProfile || isStaff || (firebaseUser && userRecord?.hasProfile)
  );
  const isSaved = Boolean(userRecord?.savedProfileIds?.includes(profile.id));
  const featured = isProfileFeatured(profile.featuredUntil);

  const photos = profile.photos?.length ? profile.photos : [];
  const activePhoto = photos[selectedPhotoIdx] || photos[0] || '';

  const lastActiveText = formatLastActive(profile.lastActiveAt || profile.updatedAt, {
    today: t.activeToday,
    yesterday: t.activeYesterday,
    daysAgo: t.activeDaysAgo,
    weekAgo: t.activeWeekAgo,
  });

  const remainingUnlocks = Math.max(
    0,
    (userRecord?.contactUnlockLimit || 0) - (userRecord?.contactUnlocksUsed || 0)
  );

  // Anonymous WhatsApp Share Message (NO real name, NO phone number)
  const shareUrl = buildWhatsAppShareUrl(
    [
      `${siteSettings.siteName} — Matrimonial Proposal`,
      `Profile ID: ${profile.profileCode}`,
      `Age: ${profile.age} yrs`,
      `District: ${profile.district}`,
      `Profession: ${profile.profession}`,
      `View Proposal: ${window.location.origin}/proposals/${profile.id}`,
    ].join('\n')
  );

  const handleUnlockContact = async () => {
    setActionMsg(null);
    if (!firebaseUser) {
      navigate(`/auth?next=/proposals/${profile.id}`);
      return;
    }
    setBusyUnlock(true);
    try {
      const res = await unlockProfileContact(profile.id);
      if (res.ok) {
        setActionMsg({ type: 'ok', text: t.contactUnlockedLabel });
      } else {
        setActionMsg({ type: 'err', text: res.reason || 'Unable to unlock contact.' });
      }
    } catch (err) {
      setActionMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to unlock contact right now.',
      });
    } finally {
      setBusyUnlock(false);
    }
  };

  const handleSendInterest = async () => {
    setActionMsg(null);
    if (!firebaseUser) {
      navigate(`/auth?next=/proposals/${profile.id}`);
      return;
    }
    setBusyInterest(true);
    try {
      const res = await sendInterest(profile);
      if (res.ok) {
        setInterestSentLocal(true);
        setActionMsg({ type: 'ok', text: t.interestSentLabel });
      } else {
        setActionMsg({ type: 'err', text: res.reason || t.interestLimitReached });
      }
    } catch (err) {
      setActionMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not send interest.',
      });
    } finally {
      setBusyInterest(false);
    }
  };

  const handleShortlist = async () => {
    if (!firebaseUser) {
      navigate(`/auth?next=/proposals/${profile.id}`);
      return;
    }
    await toggleSavedProfile(profile.id);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      navigate(`/auth?next=/proposals/${profile.id}`);
      return;
    }
    setSubmittingReport(true);
    try {
      await addDoc(collection(db, 'reports'), {
        profileId: profile.id,
        profileCode: profile.profileCode,
        targetUid: profile.uid,
        reporterUid: firebaseUser.uid,
        reporterProfileCode: userRecord?.profileCode || '',
        reason: reportReason,
        details: reportDetails.trim(),
        status: 'open',
        createdAt: new Date().toISOString(),
      });
      setReportDone(true);
      setReportDetails('');
    } catch (err) {
      setActionMsg({
        type: 'err',
        text:
          err instanceof Error
            ? err.message.replace('Firebase: ', '')
            : 'Could not submit report.',
      });
      setReportOpen(false);
    } finally {
      setSubmittingReport(false);
    }
  };

  const whatsappContactLink = buildWhatsAppUrl(
    profile.contactPhone,
    `Hello, I unlocked your matrimonial proposal (${profile.profileCode}) on ${siteSettings.siteName} and would like to connect.`
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/proposals"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#5E554E] transition-colors hover:text-[#6B1D2F]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.backToDirectory}</span>
        </Link>

        {/* Share & Save Utility Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShortlist}
            className={`inline-flex min-h-[38px] items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
              isSaved
                ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                : 'border-[#E6DFD3] bg-white text-[#1F1A17] hover:border-[#6B1D2F]'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? t.savedShortlistBtn : t.saveShortlistBtn}</span>
          </button>

          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#E6DFD3] bg-white px-3 py-1.5 text-xs font-medium text-[#1F1A17] transition-colors hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
          >
            <Share2 className="h-3.5 w-3.5 text-[#6B1D2F]" />
            <span>{t.shareWhatsAppBtn}</span>
          </a>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Portrait Gallery */}
        <div className="lg:col-span-5">
          <div className="border border-[#E6DFD3]">
            <ProfileImage
              src={activePhoto}
              alt={`Proposal ${profile.profileCode}`}
              gender={profile.gender}
              isProtected={shouldBlurPhotos}
              priority={true}
              aspectClass="aspect-[3/4]"
              hint={shouldBlurPhotos ? t.photoUnlockHint : undefined}
              size="lg"
            />
          </div>

          {canViewFullDetails && photos.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {photos.map((photoUrl, idx) => (
                <button
                  key={photoUrl.slice(0, 24) + idx}
                  type="button"
                  onClick={() => setSelectedPhotoIdx(idx)}
                  className={`overflow-hidden border transition-colors ${
                    selectedPhotoIdx === idx
                      ? 'border-[#6B1D2F]'
                      : 'border-[#E6DFD3] opacity-75 hover:opacity-100'
                  }`}
                >
                  <ProfileImage
                    src={photoUrl}
                    alt={`${profile.profileCode} ${idx + 1}`}
                    gender={profile.gender}
                    isProtected={shouldBlurPhotos}
                    priority={false}
                    aspectClass="aspect-square"
                    size="sm"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Strictly Anonymous Dossier */}
        <div className="lg:col-span-7">
          <div className="border border-[#E6DFD3] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6DFD3] pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {featured && (
                    <span className="font-semibold tracking-wide text-[#B89352]">
                      {t.featuredLabel}
                    </span>
                  )}
                  {profile.isVerified && (
                    <span className="inline-flex items-center gap-1 font-medium text-[#15803D]">
                      <BadgeCheck className="h-4 w-4 text-[#B89352]" />
                      <span>{t.verifiedLabel}</span>
                    </span>
                  )}
                  <span className="text-[#8A7F76]">{lastActiveText}</span>
                </div>

                {/* Primary Public Identifier: Strictly Profile ID (MLK-XXXX) + Bride/Groom Role Badge */}
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <h1 className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-[#1F1A17]">
                    {profile.profileCode}
                  </h1>
                  <GenderRoleBadge gender={profile.gender} size="md" />
                </div>
              </div>

              {isOwnProfile && (
                <Link
                  to="/create-profile"
                  className="inline-flex items-center gap-1.5 border border-[#6B1D2F] px-3.5 py-2 text-xs font-medium text-[#6B1D2F] hover:bg-[#6B1D2F] hover:text-white"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{t.editMyProfileBtn}</span>
                </Link>
              )}
            </div>

            {/* Preview Summary Fields (Always Visible: Age, District, basic Profession) */}
            <dl className="divide-y divide-[#E6DFD3] text-sm">
              <div className="grid grid-cols-3 py-3">
                <dt className="text-[#8A7F76]">{t.ageLabel}</dt>
                <dd className="col-span-2 font-medium tabular-nums text-[#1F1A17]">
                  {profile.age} {t.yearsShort}
                </dd>
              </div>
              <div className="grid grid-cols-3 py-3">
                <dt className="text-[#8A7F76]">{t.districtLabel}</dt>
                <dd className="col-span-2 font-medium text-[#1F1A17]">{profile.district}</dd>
              </div>
              <div className="grid grid-cols-3 py-3">
                <dt className="text-[#8A7F76]">{t.professionLabel}</dt>
                <dd className="col-span-2 font-medium text-[#1F1A17]">{profile.profession}</dd>
              </div>

              {canViewFullDetails && (
                <>
                  <div className="grid grid-cols-3 py-3">
                    <dt className="text-[#8A7F76]">{t.heightLabel}</dt>
                    <dd className="col-span-2 font-medium text-[#1F1A17]">{profile.height}</dd>
                  </div>
                  <div className="grid grid-cols-3 py-3">
                    <dt className="text-[#8A7F76]">{t.religionLabel}</dt>
                    <dd className="col-span-2 font-medium text-[#1F1A17]">{profile.religion}</dd>
                  </div>
                  <div className="grid grid-cols-3 py-3">
                    <dt className="text-[#8A7F76]">{t.educationLabel}</dt>
                    <dd className="col-span-2 font-medium text-[#1F1A17]">{profile.education}</dd>
                  </div>
                </>
              )}
            </dl>

            {!canViewFullDetails ? (
              /* Access Gate: Logged-out or Incomplete Profile Visitors */
              <div className="mt-6 border border-[#E6DFD3] bg-[#FAF7F2] p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#E6DFD3] bg-white text-[#6B1D2F]">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-editorial text-lg font-semibold text-[#1F1A17]">
                      {!firebaseUser ? t.gateSignInTitle : t.gateCompleteProfileTitle}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#5E554E]">
                      {!firebaseUser ? t.gateSignInDesc : t.gateCompleteProfileDesc}
                    </p>
                    <div className="mt-4">
                      {!firebaseUser ? (
                        <Link
                          to={`/auth?next=/proposals/${profile.id}`}
                          className="inline-flex min-h-[44px] items-center bg-[#6B1D2F] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#541524]"
                        >
                          {t.gateSignInBtn}
                        </Link>
                      ) : (
                        <Link
                          to="/create-profile"
                          className="inline-flex min-h-[44px] items-center bg-[#6B1D2F] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#541524]"
                        >
                          {t.gateCompleteProfileBtn}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <>
                {/* Personal Overview */}
                <div className="mt-6 border-t border-[#E6DFD3] pt-6">
                  <h2 className="text-xs font-semibold tracking-wide text-[#8A7F76]">
                    {t.aboutLabel}
                  </h2>
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-[#1F1A17]">
                    {profile.bio}
                  </p>
                </div>

                {/* Optional Voice Bio Audio Player (respects owner privacy lock) */}
                {profile.voiceBioUrl && (
                  <div className="mt-6 border-t border-[#E6DFD3] pt-6">
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#8A7F76]">
                      <Volume2 className="h-4 w-4 text-[#6B1D2F]" />
                      <span>{t.voiceBioLabel}</span>
                    </div>
                    {shouldBlurPhotos ? (
                      <p className="mt-2 text-xs text-[#5E554E]">{t.voiceBioLockedHint}</p>
                    ) : (
                      <audio
                        controls
                        preload="metadata"
                        src={profile.voiceBioUrl}
                        className="mt-3 w-full"
                      />
                    )}
                  </div>
                )}

                {/* Direct Contact & Interest Section */}
                <div className="mt-8 border-t border-[#E6DFD3] pt-6">
                  <h2 className="font-editorial text-lg font-semibold text-[#1F1A17]">
                    {t.contactSectionTitle}
                  </h2>

                  {actionMsg && (
                    <div
                      className={`mt-3 border px-4 py-2.5 text-xs ${
                        actionMsg.type === 'ok'
                          ? 'border-[#B89352] bg-[#FAF7F2] text-[#1F1A17]'
                          : 'border-[#6B1D2F]/40 bg-[#6B1D2F]/5 text-[#6B1D2F]'
                      }`}
                    >
                      {actionMsg.text}
                    </div>
                  )}

                  {isUnlocked ? (
                    <div className="mt-4 border border-[#E6DFD3] bg-[#FAF7F2] p-5">
                      <p className="text-xs text-[#8A7F76]">{t.contactUnlockedLabel}</p>
                      <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-[#1F1A17]">
                        {profile.contactPhone}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <a
                          href={`tel:${profile.contactPhone.replace(/\s+/g, '')}`}
                          className="inline-flex min-h-[42px] items-center gap-2 bg-[#6B1D2F] px-4 py-2 text-xs font-medium text-white hover:bg-[#541524]"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          <span>{t.callNow}</span>
                        </a>
                        <a
                          href={whatsappContactLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 border border-[#1F1A17]/25 bg-white px-4 py-2 text-xs font-medium text-[#1F1A17] hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-[#6B1D2F]" />
                          <span>{t.chatOnWhatsApp}</span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 border border-[#E6DFD3] bg-[#FAF7F2] p-5">
                      <p className="text-sm leading-relaxed text-[#5E554E]">
                        {t.contactLockedMessage}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        {hasActivePaidPlan && remainingUnlocks > 0 ? (
                          <button
                            type="button"
                            disabled={busyUnlock}
                            onClick={handleUnlockContact}
                            className="inline-flex min-h-[44px] items-center gap-2 bg-[#6B1D2F] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#541524] disabled:opacity-60"
                          >
                            <Unlock className="h-4 w-4" />
                            <span>
                              {t.unlockContactBtn} ({remainingUnlocks} left)
                            </span>
                          </button>
                        ) : (
                          <Link
                            to="/packages"
                            className="inline-flex min-h-[44px] items-center gap-2 bg-[#6B1D2F] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#541524]"
                          >
                            <Lock className="h-4 w-4" />
                            <span>{t.upgradeToUnlockBtn}</span>
                          </Link>
                        )}

                        {!isOwnProfile && (
                          <button
                            type="button"
                            disabled={busyInterest || interestSentLocal}
                            onClick={handleSendInterest}
                            className="inline-flex min-h-[44px] items-center gap-2 border border-[#1F1A17]/25 bg-white px-5 py-2.5 text-xs font-medium text-[#1F1A17] transition-colors hover:border-[#6B1D2F] hover:text-[#6B1D2F] disabled:opacity-60"
                          >
                            {interestSentLocal ? (
                              <>
                                <Check className="h-4 w-4 text-[#6B1D2F]" />
                                <span>{t.interestSentLabel}</span>
                              </>
                            ) : (
                              <>
                                <Heart className="h-4 w-4 text-[#6B1D2F]" />
                                <span>{t.sendInterestBtn}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Subtle Report Profile Button */}
                  {!isOwnProfile && (
                    <div className="mt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setReportDone(false);
                          setReportOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs text-[#8A7F76] transition-colors hover:text-[#6B1D2F]"
                      >
                        <Flag className="h-3.5 w-3.5" />
                        <span>{t.reportProfileBtn}</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Report Profile Modal */}
      {reportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/55 px-4 py-6"
        >
          <div className="w-full max-w-md border border-[#E6DFD3] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-3">
              <div>
                <p className="font-mono text-xs text-[#8A7F76]">{profile.profileCode}</p>
                <h3 className="font-editorial text-lg font-semibold text-[#1F1A17]">
                  {t.reportModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                aria-label="Close"
                className="p-1 text-[#8A7F76] hover:text-[#1F1A17]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {reportDone ? (
              <div className="py-6 text-center">
                <p className="text-sm text-[#1F1A17]">{t.reportSuccessMsg}</p>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="mt-5 bg-[#6B1D2F] px-5 py-2 text-xs font-medium text-white"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="mt-4 space-y-4">
                <div>
                  <p className="text-xs font-medium text-[#1F1A17]">{t.reportReasonLabel}</p>
                  <div className="mt-2 space-y-2 text-xs">
                    {(
                      [
                        { id: 'fake_info', label: t.reportReasonFake },
                        { id: 'inappropriate_content', label: t.reportReasonInappropriate },
                        { id: 'scam', label: t.reportReasonScam },
                        { id: 'already_married', label: t.reportReasonMarried },
                      ] as const
                    ).map((opt) => (
                      <label
                        key={opt.id}
                        className="flex cursor-pointer items-center gap-2.5 border border-[#E6DFD3] px-3 py-2.5 hover:border-[#6B1D2F]"
                      >
                        <input
                          type="radio"
                          name="reportReason"
                          checked={reportReason === opt.id}
                          onChange={() => setReportReason(opt.id)}
                          className="accent-[#6B1D2F]"
                        />
                        <span className="text-[#1F1A17]">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder={t.reportNotePlaceholder}
                  className="w-full border border-[#E6DFD3] p-2.5 text-xs text-[#1F1A17] focus:border-[#6B1D2F] focus:outline-none"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="h-10 border border-[#E6DFD3] px-4 text-xs text-[#5E554E]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReport}
                    className="h-10 bg-[#6B1D2F] px-5 text-xs font-medium text-white hover:bg-[#541524] disabled:opacity-60"
                  >
                    {submittingReport ? 'Submitting...' : t.reportSubmitBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
