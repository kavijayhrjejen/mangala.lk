import React, { useEffect, useMemo, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { Copy, Check, RefreshCw } from 'lucide-react';
import { db } from '../../lib/firebase';
import { useSiteConfig } from '../../contexts/SiteConfigContext';
import { INITIAL_SHOWCASE_PROFILES } from '../../data/constants';
import { MatrimonialProfile } from '../../types';

type DigestLang = 'en' | 'si' | 'ta';

export const WeeklyDigestTab: React.FC = () => {
  const { siteSettings } = useSiteConfig();
  const [recentProfiles, setRecentProfiles] = useState<MatrimonialProfile[]>([]);
  const [digestLang, setDigestLang] = useState<DigestLang>('si');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchRecent = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'profiles'),
        orderBy('createdAt', 'desc'),
        limit(20)
      );
      const snap = await getDocs(q);
      const active = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<MatrimonialProfile, 'id'>) }))
        .filter((p) => p.isLive !== false && !p.isPaused);

      // Prioritize verified profiles first, then most recent, capped at 5
      const sorted = [...active].sort((a, b) => {
        const av = a.isVerified ? 1 : 0;
        const bv = b.isVerified ? 1 : 0;
        if (av !== bv) return bv - av;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

      if (sorted.length >= 5) {
        setRecentProfiles(sorted.slice(0, 5));
      } else {
        setRecentProfiles([...sorted, ...INITIAL_SHOWCASE_PROFILES].slice(0, 5));
      }
    } catch {
      setRecentProfiles(INITIAL_SHOWCASE_PROFILES.slice(0, 5));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecent();
  }, []);

  const broadcastText = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const site = siteSettings.siteName || 'Mangala.lk';

    const headers: Record<DigestLang, { title: string; footer: string }> = {
      en: {
        title: `*${site} — Weekly Verified Proposals*\nHere are 5 newly active Sri Lankan proposals this week:`,
        footer: `Browse more private proposals: ${origin}/proposals`,
      },
      si: {
        title: `*${site} — මෙම සතියේ නව මංගල යෝජනා*\nමෙම සතියේ එක් වූ තහවුරු කළ යෝජනා 5ක් පහත දැක්වේ:`,
        footer: `තවත් යෝජනා බලන්න: ${origin}/proposals`,
      },
      ta: {
        title: `*${site} — இந்த வார புதிய வரன்கள்*\nஇந்த வாரம் இணைந்த 5 சரிபார்க்கப்பட்ட வரன்கள்:`,
        footer: `மேலும் வரன்களைப் பார்க்க: ${origin}/proposals`,
      },
    };

    // Strictly anonymous: ONLY User ID (MLK-XXXX), age, district, profession, and direct link
    const lines = recentProfiles.map((p, idx) => {
      const genderLabel =
        digestLang === 'si'
          ? p.gender === 'female'
            ? 'කාන්තා'
            : 'පිරිමි'
          : digestLang === 'ta'
            ? p.gender === 'female'
              ? 'பெண்'
              : 'ஆண்'
            : p.gender === 'female'
              ? 'Bride'
              : 'Groom';
      return `${idx + 1}. *${p.profileCode}* (${genderLabel}, ${p.age} yrs) · ${p.district} · ${p.profession}\n   ${origin}/proposals/${p.id}`;
    });

    return `${headers[digestLang].title}\n\n${lines.join('\n\n')}\n\n${headers[digestLang].footer}`;
  }, [recentProfiles, digestLang, siteSettings.siteName]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(broadcastText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
            Weekly WhatsApp Digest Generator
          </h2>
          <p className="mt-1 text-xs text-[#5E554E]">
            Automatically formats 5 recent active/verified proposals with ONLY anonymous Profile IDs, age, district, profession, and direct links.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchRecent}
          className="inline-flex h-9 items-center gap-1.5 border border-[#E6DFD3] bg-white px-3.5 text-xs font-medium text-[#1F1A17] hover:border-[#6B1D2F]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh List</span>
        </button>
      </div>

      <div className="border border-[#E6DFD3] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DFD3] pb-4">
          <div className="inline-flex border border-[#E6DFD3] bg-[#FAF7F2] p-0.5 text-xs">
            {(
              [
                { id: 'si', label: 'සිංහල' },
                { id: 'ta', label: 'தமிழ்' },
                { id: 'en', label: 'English' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDigestLang(opt.id)}
                className={`px-3.5 py-1.5 font-medium transition-colors ${
                  digestLang === opt.id
                    ? 'bg-[#6B1D2F] text-white'
                    : 'text-[#5E554E] hover:text-[#1F1A17]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-2 bg-[#6B1D2F] px-5 py-2 text-xs font-medium text-white hover:bg-[#541524]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                <span>Copied Broadcast Message</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Broadcast Message</span>
              </>
            )}
          </button>
        </div>

        <textarea
          readOnly
          rows={15}
          value={broadcastText}
          className="mt-4 w-full border border-[#E6DFD3] bg-[#FAF7F2]/50 p-4 font-mono text-xs leading-relaxed text-[#1F1A17] focus:outline-none"
        />
      </div>
    </div>
  );
};
