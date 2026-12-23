import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useAuth } from '../contexts/AuthContext';
import { useProfiles } from '../hooks/useProfiles';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { HERO_COUPLE_IMAGE, HERITAGE_LAMP_IMAGE } from '../data/constants';
import { ProfileCard } from '../components/ProfileCard';
import { ProfileGridSkeleton } from '../components/Skeletons';

export const HomePage: React.FC = () => {
  const { t } = useLanguage();
  const { siteSettings, reviews } = useSiteConfig();
  const { firebaseUser, userRecord, myProfile } = useAuth();
  const { profiles, loading } = useProfiles();

  useDocumentMeta({
    title: `${siteSettings.siteName} — Private Sri Lankan Matrimonial Proposals`,
    description: t.heroSubtitle,
    image: HERO_COUPLE_IMAGE,
  });

  const viewerGender = firebaseUser ? myProfile?.gender || userRecord?.gender : undefined;
  const forcedOppositeGender =
    viewerGender === 'male' ? 'female' : viewerGender === 'female' ? 'male' : null;

  const featuredProfiles = profiles
    .filter((p) => {
      if (p.isPaused) return false;
      if (forcedOppositeGender) {
        if (firebaseUser && p.uid === firebaseUser.uid) return false;
        if (p.gender !== forcedOppositeGender) return false;
      }
      return true;
    })
    .slice(0, 4);

  return (
    <div>
      {/* Editorial Split Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-12 lg:pt-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-[0.14em] text-[#B89352]">
              {t.heroKicker}
            </p>
            <h1 className="font-editorial mt-4 text-3xl font-semibold leading-[1.16] tracking-tight text-[#1F1A17] sm:text-5xl">
              {t.heroTitle}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5E554E]">
              {t.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/proposals"
                className="inline-flex min-h-[46px] items-center gap-2 bg-[#6B1D2F] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#541524]"
              >
                <span>{t.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/create-profile"
                className="inline-flex min-h-[46px] items-center border border-[#1F1A17]/25 bg-white px-6 py-3 text-sm font-medium text-[#1F1A17] transition-colors hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
              >
                {t.heroSecondaryCta}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full overflow-hidden border border-[#E6DFD3] bg-[#F2ECE2]">
              <img
                src={HERO_COUPLE_IMAGE}
                alt="Sri Lankan couple in traditional Kandyan Nilame attire and bridal Osariya on a traditional Poruwa"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full min-h-[300px] w-full object-cover object-center lg:min-h-[440px]"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 3-Column Operational Ribbon below the Hero Split */}
        <div className="mt-10 grid grid-cols-1 border-y border-[#E6DFD3] bg-white sm:grid-cols-3 sm:divide-x sm:divide-[#E6DFD3]">
          <div className="border-b border-[#E6DFD3] px-6 py-5 sm:border-b-0">
            <p className="text-sm font-semibold text-[#1F1A17]">{t.heroMetricDirect}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#5E554E]">
              {t.heroMetricDirectDesc}
            </p>
          </div>
          <div className="border-b border-[#E6DFD3] px-6 py-5 sm:border-b-0">
            <p className="text-sm font-semibold text-[#1F1A17]">{t.heroMetricPrivacy}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#5E554E]">
              {t.heroMetricPrivacyDesc}
            </p>
          </div>
          <div className="px-6 py-5">
            <p className="text-sm font-semibold text-[#1F1A17]">{t.heroMetricTrilingual}</p>
            <p className="mt-1 text-xs leading-relaxed text-[#5E554E]">
              {t.heroMetricTrilingualDesc}
            </p>
          </div>
        </div>
      </section>

      {/* Featured Recent Proposals */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#E6DFD3] pb-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
              {t.featuredHeading}
            </h2>
            <p className="mt-1.5 text-sm text-[#5E554E]">{t.featuredSubheading}</p>
          </div>
          <Link
            to="/proposals"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B1D2F] hover:underline"
          >
            <span>{t.viewAllProposals}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8">
            <ProfileGridSkeleton count={4} columns="4" />
          </div>
        ) : featuredProfiles.length === 0 ? (
          <div className="mt-8 border border-[#E6DFD3] bg-white px-6 py-12 text-center">
            <p className="font-editorial text-xl text-[#1F1A17]">{t.noProfilesFound}</p>
            <p className="mt-2 text-sm text-[#5E554E]">{t.featuredSubheading}</p>
            <Link
              to="/create-profile"
              className="mt-6 inline-flex min-h-[44px] items-center bg-[#6B1D2F] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#541524]"
            >
              {t.heroSecondaryCta}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProfiles.map((profile) => (
              <ProfileCard key={profile.id} profile={profile} />
            ))}
          </div>
        )}
      </section>

      {/* Editorial Process Section */}
      <section className="border-y border-[#E6DFD3] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="h-full overflow-hidden border border-[#E6DFD3] bg-[#FAF7F2]">
                <img
                  src={HERITAGE_LAMP_IMAGE}
                  alt="Traditional Sri Lankan brass oil lamp with white jasmine blossoms"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full min-h-[260px] w-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-7">
              <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
                {t.howItWorksHeading}
              </h2>

              <div className="mt-8 divide-y divide-[#E6DFD3] border-y border-[#E6DFD3]">
                <div className="py-5">
                  <h3 className="text-base font-semibold text-[#6B1D2F]">{t.step1Title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E554E]">
                    {t.step1Desc}
                  </p>
                </div>
                <div className="py-5">
                  <h3 className="text-base font-semibold text-[#6B1D2F]">{t.step2Title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E554E]">
                    {t.step2Desc}
                  </p>
                </div>
                <div className="py-5">
                  <h3 className="text-base font-semibold text-[#6B1D2F]">
                    {siteSettings.connectionMode === 'mutual_request'
                      ? t.step3MutualTitle
                      : t.step3Title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E554E]">
                    {siteSettings.connectionMode === 'mutual_request'
                      ? t.step3MutualDesc
                      : t.step3Desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Community Reviews Section */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 lg:pt-20">
        <div className="border-b border-[#E6DFD3] pb-6">
          <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17] sm:text-3xl">
            {t.reviewsHeading}
          </h2>
          <p className="mt-1.5 text-sm text-[#5E554E]">{t.reviewsSubheading}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {reviews.map((review) => {
            const safeRating = Math.min(5, Math.max(1, Math.round(review.rating || 5)));
            const monogram = review.name
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((w) => w[0]?.toUpperCase())
              .join('');

            return (
              <article
                key={review.id}
                className="flex flex-col justify-between border border-[#E6DFD3] bg-white p-6"
              >
                <div>
                  <div className="flex items-center gap-1" aria-label={`${safeRating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((starIndex) => (
                      <Star
                        key={starIndex}
                        className={`h-4 w-4 ${
                          starIndex <= safeRating
                            ? 'fill-[#B89352] text-[#B89352]'
                            : 'text-[#E6DFD3]'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-xs tabular-nums text-[#8A7F76]">
                      {safeRating}.0 / 5
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#1F1A17]">
                    “{review.text}”
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-[#E6DFD3] pt-4">
                  {review.photoUrl ? (
                    <img
                      src={review.photoUrl}
                      alt={review.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 border border-[#E6DFD3] object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center border border-[#E6DFD3] bg-[#FAF7F2] font-editorial text-sm font-semibold text-[#6B1D2F]">
                      {monogram || 'M'}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1F1A17]">
                      {review.name}
                    </p>
                    {review.location && (
                      <p className="truncate text-xs text-[#8A7F76]">{review.location}</p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
