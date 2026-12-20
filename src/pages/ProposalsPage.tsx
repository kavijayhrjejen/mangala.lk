import React, { useMemo, useState } from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useProfiles } from '../hooks/useProfiles';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { RELIGIONS, SRI_LANKAN_DISTRICTS } from '../data/constants';
import { ProfileCard } from '../components/ProfileCard';

export const ProposalsPage: React.FC = () => {
  const { t } = useLanguage();
  const { siteSettings } = useSiteConfig();
  const { profiles, loading, loadingMore, hasMore, loadMore } = useProfiles();

  useDocumentMeta({
    title: `${t.directoryTitle} — ${siteSettings.siteName}`,
    description: t.directorySubtitle,
  });

  const [gender, setGender] = useState<'all' | 'female' | 'male'>('all');
  const [district, setDistrict] = useState<string>('');
  const [religion, setReligion] = useState<string>('');
  const [minAge, setMinAge] = useState<string>('');
  const [maxAge, setMaxAge] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredProfiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const min = minAge ? Number(minAge) : null;
    const max = maxAge ? Number(maxAge) : null;

    return profiles.filter((p) => {
      if (p.isPaused) return false;
      if (gender !== 'all' && p.gender !== gender) return false;
      if (district && p.district !== district) return false;
      if (religion && p.religion !== religion) return false;
      if (min !== null && !Number.isNaN(min) && p.age < min) return false;
      if (max !== null && !Number.isNaN(max) && p.age > max) return false;
      if (q) {
        // Strictly anonymous search: Profile ID, profession, education, district, religion ONLY (never real name)
        const haystack =
          `${p.profileCode} ${p.profession} ${p.education} ${p.district} ${p.religion}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [profiles, gender, district, religion, minAge, maxAge, searchQuery]);

  const hasActiveFilters =
    gender !== 'all' ||
    district !== '' ||
    religion !== '' ||
    minAge !== '' ||
    maxAge !== '' ||
    searchQuery !== '';

  const resetAll = () => {
    setGender('all');
    setDistrict('');
    setReligion('');
    setMinAge('');
    setMaxAge('');
    setSearchQuery('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="border-b border-[#E6DFD3] pb-6">
        <h1 className="font-editorial text-3xl font-semibold text-[#1F1A17] sm:text-4xl">
          {t.directoryTitle}
        </h1>
        <p className="mt-2 text-sm text-[#5E554E]">{t.directorySubtitle}</p>
      </div>

      {/* Filter Panel */}
      <div className="mt-6 border border-[#E6DFD3] bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DFD3] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 text-xs font-medium text-[#5E554E]">{t.filterGender}:</span>
            <div className="inline-flex border border-[#E6DFD3] bg-[#FAF7F2] p-0.5 text-xs">
              {(
                [
                  { id: 'all', label: t.genderAll },
                  { id: 'female', label: t.genderFemale },
                  { id: 'male', label: t.genderMale },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGender(tab.id)}
                  className={`whitespace-nowrap px-3 py-2 font-medium transition-colors ${
                    gender === tab.id
                      ? 'bg-[#6B1D2F] text-white'
                      : 'text-[#5E554E] hover:text-[#1F1A17]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#5E554E]">
            <span className="tabular-nums font-medium text-[#1F1A17]">
              {filteredProfiles.length} {t.resultsCount}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B1D2F] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.resetFilters}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7F76]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.filterSearchPlaceholder}
              className="h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/50 pl-9 pr-3 text-sm text-[#1F1A17] placeholder:text-[#8A7F76] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label={t.filterDistrict}
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/50 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            >
              <option value="">{t.allDistricts}</option>
              {SRI_LANKAN_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label={t.filterReligion}
              value={religion}
              onChange={(e) => setReligion(e.target.value)}
              className="h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/50 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            >
              <option value="">{t.allReligions}</option>
              {RELIGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 lg:col-span-2">
            <input
              type="number"
              min={18}
              max={75}
              value={minAge}
              onChange={(e) => setMinAge(e.target.value)}
              placeholder={t.filterAgeMin}
              aria-label={t.filterAgeMin}
              className="h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/50 px-2.5 text-sm tabular-nums text-[#1F1A17] placeholder:text-[#8A7F76] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
            <input
              type="number"
              min={18}
              max={75}
              value={maxAge}
              onChange={(e) => setMaxAge(e.target.value)}
              placeholder={t.filterAgeMax}
              aria-label={t.filterAgeMax}
              className="h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/50 px-2.5 text-sm tabular-nums text-[#1F1A17] placeholder:text-[#8A7F76] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-[420px] animate-pulse border border-[#E6DFD3] bg-white"
            />
          ))}
        </div>
      ) : filteredProfiles.length === 0 ? (
        <div className="mt-10 border border-[#E6DFD3] bg-white px-6 py-16 text-center">
          <p className="font-editorial text-xl text-[#1F1A17]">{t.noProfilesFound}</p>
          <p className="mt-2 text-sm text-[#5E554E]">{t.noProfilesHint}</p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-6 bg-[#6B1D2F] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#541524]"
          >
            {t.resetFilters}
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProfiles.map((profile) => (
              <ProfileCard key={profile.id} profile={profile} />
            ))}
          </div>

          {/* Firestore Cursor Pagination ("Load More") */}
          {hasMore && (
            <div className="mt-10 text-center">
              <button
                type="button"
                disabled={loadingMore}
                onClick={loadMore}
                className="min-h-[46px] border border-[#6B1D2F] bg-white px-7 py-2.5 text-xs font-medium text-[#6B1D2F] transition-colors hover:bg-[#6B1D2F] hover:text-white disabled:opacity-60"
              >
                {loadingMore ? t.loadingMore : t.loadMoreBtn}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
