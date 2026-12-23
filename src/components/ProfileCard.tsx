import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck, Bookmark } from 'lucide-react';
import { MatrimonialProfile } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useAuth } from '../contexts/AuthContext';
import {
  formatLastActive,
  isProfileFeatured,
  isProfilePhotoBlurred,
} from '../lib/firebase';
import { cacheProfile } from '../lib/profileCache';
import { formatChildrenSummary, getMaritalStatusLabel } from '../lib/maritalStatus';
import { GenderRoleBadge } from './GenderRoleBadge';
import { ProfileImage } from './ProfileImage';

interface ProfileCardProps {
  profile: MatrimonialProfile;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({ profile }) => {
  const { t } = useLanguage();
  const { siteSettings } = useSiteConfig();
  const { firebaseUser, userRecord, isStaff, isMutuallyConnectedWith, toggleSavedProfile } =
    useAuth();
  const navigate = useNavigate();

  const isOwnProfile = Boolean(firebaseUser && profile.uid === firebaseUser.uid);
  const isMutualMode = siteSettings.connectionMode === 'mutual_request';
  const hasPhotoAccess = Boolean(
    isOwnProfile ||
      isStaff ||
      (isMutualMode
        ? isMutuallyConnectedWith(profile.uid)
        : userRecord?.unlockedProfileIds?.includes(profile.id))
  );
  // User-Controlled Blur ONLY: photo renders clearly unless the profile owner enabled Blur / Hide My Photo
  const shouldBlurPhoto = isProfilePhotoBlurred(profile) && !hasPhotoAccess;

  const isSaved = Boolean(userRecord?.savedProfileIds?.includes(profile.id));
  const featured = isProfileFeatured(profile.featuredUntil);
  const primaryPhoto = profile.photos?.[0];
  const maritalLabel = getMaritalStatusLabel(profile.maritalStatus, t);
  const childrenSummary =
    profile.maritalStatus && profile.maritalStatus !== 'never_married' && profile.hasChildren
      ? formatChildrenSummary(profile.maritalStatus, profile.hasChildren, profile.childrenCount, t)
      : '';

  const lastActiveText = formatLastActive(profile.lastActiveAt || profile.updatedAt, {
    today: t.activeToday,
    yesterday: t.activeYesterday,
    daysAgo: t.activeDaysAgo,
    weekAgo: t.activeWeekAgo,
  });

  const handleBookmarkClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!firebaseUser) {
      navigate('/auth?next=/proposals');
      return;
    }
    await toggleSavedProfile(profile.id);
  };

  return (
    <Link
      to={`/proposals/${profile.id}`}
      state={{ prefetchedProfile: profile }}
      onClick={() => cacheProfile(profile)}
      className={`group flex flex-col border bg-white transition-colors duration-150 ${
        featured
          ? 'border-[#B89352] hover:border-[#6B1D2F]'
          : 'border-[#E6DFD3] hover:border-[#B89352]'
      }`}
    >
      {/* Portrait Container (3:4 editorial ratio with shimmer + fade-in) */}
      <div className="relative w-full">
        <ProfileImage
          src={primaryPhoto}
          alt={`Proposal ${profile.profileCode}`}
          gender={profile.gender}
          isProtected={shouldBlurPhoto}
          priority={false}
          aspectClass="aspect-[3/4]"
          size="md"
          hoverZoom
        />

        {/* Shortlist / Bookmark Action */}
        <button
          type="button"
          onClick={handleBookmarkClick}
          aria-label={isSaved ? t.savedShortlistBtn : t.saveShortlistBtn}
          className={`absolute right-2.5 top-2.5 z-10 flex h-9 w-9 items-center justify-center border transition-colors ${
            isSaved
              ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
              : 'border-[#E6DFD3]/90 bg-white/90 text-[#1F1A17] hover:border-[#6B1D2F] hover:text-[#6B1D2F]'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Anonymous Editorial Details (STRICTLY Profile ID only — NEVER real name) */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {featured && (
          <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-[#B89352]">
            {t.featuredLabel}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="font-mono text-lg font-semibold tracking-tight tabular-nums text-[#1F1A17] group-hover:text-[#6B1D2F]">
              {profile.profileCode}
            </h3>
            <GenderRoleBadge gender={profile.gender} size="sm" />
          </div>

          {profile.isVerified && (
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#15803D]">
              <BadgeCheck className="h-3.5 w-3.5 text-[#B89352]" />
              <span>{t.verifiedLabel}</span>
            </span>
          )}
        </div>

        {/* Clean unboxed inline metadata */}
        <p className="mt-1.5 text-xs text-[#5E554E] tabular-nums">
          <span>
            {profile.age} {t.yearsShort}
          </span>
          <span className="mx-1.5 text-[#B89352]" aria-hidden="true">
            ·
          </span>
          <span>{profile.district}</span>
          <span className="mx-1.5 text-[#B89352]" aria-hidden="true">
            ·
          </span>
          <span>{profile.religion}</span>
        </p>

        {maritalLabel && (
          <p className="mt-1 truncate text-[11px] font-medium text-[#8A7F76]">
            <span>{maritalLabel}</span>
            {childrenSummary && (
              <>
                <span className="mx-1.5 text-[#B89352]" aria-hidden="true">
                  ·
                </span>
                <span>{childrenSummary}</span>
              </>
            )}
          </p>
        )}

        <div className="mt-3 border-t border-[#E6DFD3] pt-3">
          <p className="truncate text-sm font-medium text-[#1F1A17]">{profile.profession}</p>
          <p className="mt-0.5 truncate text-xs text-[#5E554E]">{profile.education}</p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs">
          <span className="text-[11px] text-[#8A7F76]">{lastActiveText}</span>
          <span className="font-medium text-[#6B1D2F] group-hover:underline">
            {t.viewProfile} →
          </span>
        </div>
      </div>
    </Link>
  );
};
