import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  BankDetails,
  ConnectionMode,
  ReviewItem,
  SiteSettings,
  SubscriptionPackage,
} from '../types';
import {
  DEFAULT_PACKAGES,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_SETTINGS,
} from '../data/constants';

interface SiteConfigContextValue {
  siteSettings: SiteSettings;
  packages: SubscriptionPackage[];
  reviews: ReviewItem[];
  loadingConfig: boolean;
  refreshSiteConfig: () => Promise<void>;
}

const CACHE_KEY = 'mlk_site_config_v3';

interface CachedSiteConfig {
  siteSettings: SiteSettings;
  packages: SubscriptionPackage[];
  reviews: ReviewItem[];
}

function normalizeConnectionMode(value: unknown): ConnectionMode | null {
  if (value === 'mutual_request' || value === 'direct_unlock') return value;
  return null;
}

function normalizePackages(items: SubscriptionPackage[]): SubscriptionPackage[] {
  return items.map((pkg) => {
    const reqLimit =
      typeof pkg.requestLimit === 'number'
        ? pkg.requestLimit
        : typeof pkg.interestLimit === 'number'
          ? pkg.interestLimit
          : 5;
    return {
      ...pkg,
      contactUnlockLimit: Number(pkg.contactUnlockLimit) || 0,
      requestLimit: reqLimit,
      interestLimit: reqLimit,
    };
  });
}

function readCachedConfig(): CachedSiteConfig | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedSiteConfig>;
    if (!parsed.siteSettings) return null;
    return {
      siteSettings: {
        ...DEFAULT_SITE_SETTINGS,
        ...parsed.siteSettings,
        connectionMode:
          normalizeConnectionMode(parsed.siteSettings.connectionMode) ||
          DEFAULT_SITE_SETTINGS.connectionMode,
        bankDetails: {
          ...DEFAULT_SITE_SETTINGS.bankDetails,
          ...(parsed.siteSettings.bankDetails || {}),
        },
      },
      packages:
        Array.isArray(parsed.packages) && parsed.packages.length > 0
          ? normalizePackages(parsed.packages)
          : DEFAULT_PACKAGES,
      reviews:
        Array.isArray(parsed.reviews) && parsed.reviews.length > 0
          ? parsed.reviews
          : DEFAULT_REVIEWS,
    };
  } catch {
    return null;
  }
}

function writeCachedConfig(payload: CachedSiteConfig): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

const SiteConfigContext = createContext<SiteConfigContextValue | undefined>(undefined);

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = readCachedConfig();

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    () => initial?.siteSettings ?? DEFAULT_SITE_SETTINGS
  );
  const [packages, setPackages] = useState<SubscriptionPackage[]>(
    () => initial?.packages ?? DEFAULT_PACKAGES
  );
  const [reviews, setReviews] = useState<ReviewItem[]>(
    () => initial?.reviews ?? DEFAULT_REVIEWS
  );
  const [loadingConfig, setLoadingConfig] = useState<boolean>(() => !initial);

  const refreshSiteConfig = useCallback(async () => {
    try {
      // Single parallel batch for fast initial hydration
      const [legacySnap, brandingSnap, opsSnap, packagesSnap, reviewsSnap] =
        await Promise.all([
          getDoc(doc(db, 'settings', 'site')).catch(() => null),
          getDoc(doc(db, 'settings', 'branding')).catch(() => null),
          getDoc(doc(db, 'settings', 'operations')).catch(() => null),
          getDoc(doc(db, 'settings', 'packages')).catch(() => null),
          getDocs(query(collection(db, 'reviews'), orderBy('createdAt', 'desc'))).catch(
            () => null
          ),
        ]);

      const legacy = legacySnap?.exists()
        ? (legacySnap.data() as Partial<SiteSettings>)
        : {};
      const brand = brandingSnap?.exists()
        ? (brandingSnap.data() as Partial<SiteSettings>)
        : {};
      const ops = opsSnap?.exists()
        ? (opsSnap.data() as Partial<SiteSettings>)
        : {};

      const mergedBank: BankDetails = {
        ...DEFAULT_SITE_SETTINGS.bankDetails,
        ...(legacy.bankDetails || {}),
        ...(ops.bankDetails || {}),
      };

      const resolvedMode: ConnectionMode =
        normalizeConnectionMode(legacy.connectionMode) ||
        normalizeConnectionMode(ops.connectionMode) ||
        DEFAULT_SITE_SETTINGS.connectionMode;

      const nextSettings: SiteSettings = {
        siteName:
          brand.siteName?.trim() ||
          legacy.siteName?.trim() ||
          DEFAULT_SITE_SETTINGS.siteName,
        logoUrl:
          brand.logoUrl !== undefined
            ? brand.logoUrl
            : legacy.logoUrl !== undefined
              ? legacy.logoUrl
              : DEFAULT_SITE_SETTINGS.logoUrl,
        faviconUrl:
          brand.faviconUrl !== undefined
            ? brand.faviconUrl
            : legacy.faviconUrl !== undefined
              ? legacy.faviconUrl
              : DEFAULT_SITE_SETTINGS.faviconUrl,
        connectionMode: resolvedMode,
        whatsappNumber:
          ops.whatsappNumber?.trim() ||
          legacy.whatsappNumber?.trim() ||
          DEFAULT_SITE_SETTINGS.whatsappNumber,
        bankDetails: mergedBank,
        boostPriceLkr:
          typeof ops.boostPriceLkr === 'number'
            ? ops.boostPriceLkr
            : typeof legacy.boostPriceLkr === 'number'
              ? legacy.boostPriceLkr
              : DEFAULT_SITE_SETTINGS.boostPriceLkr,
        tagline: DEFAULT_SITE_SETTINGS.tagline,
      };

      const pkgData = packagesSnap?.exists()
        ? (packagesSnap.data() as { items?: SubscriptionPackage[] })
        : null;
      const nextPackages =
        Array.isArray(pkgData?.items) && pkgData.items.length > 0
          ? normalizePackages(pkgData.items)
          : DEFAULT_PACKAGES;

      const nextReviews =
        reviewsSnap && !reviewsSnap.empty
          ? reviewsSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ReviewItem, 'id'>),
            }))
          : DEFAULT_REVIEWS;

      setSiteSettings(nextSettings);
      setPackages(nextPackages);
      setReviews(nextReviews);

      writeCachedConfig({
        siteSettings: nextSettings,
        packages: nextPackages,
        reviews: nextReviews,
      });
    } finally {
      setLoadingConfig(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteConfig();

    // Lightweight live listener on `settings/site` & `settings/packages` so switching
    // connectionMode or package limits in /manage reflects immediately across all open views
    const unsubSite = onSnapshot(
      doc(db, 'settings', 'site'),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() as Partial<SiteSettings>;
        const liveMode = normalizeConnectionMode(data.connectionMode);
        if (!liveMode) return;
        setSiteSettings((prev) => {
          if (prev.connectionMode === liveMode) return prev;
          const updated: SiteSettings = { ...prev, connectionMode: liveMode };
          const cached = readCachedConfig();
          writeCachedConfig({
            siteSettings: updated,
            packages: cached?.packages ?? DEFAULT_PACKAGES,
            reviews: cached?.reviews ?? DEFAULT_REVIEWS,
          });
          return updated;
        });
      },
      () => {}
    );

    const unsubPackages = onSnapshot(
      doc(db, 'settings', 'packages'),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() as { items?: SubscriptionPackage[] };
        if (Array.isArray(data.items) && data.items.length > 0) {
          const normalized = normalizePackages(data.items);
          setPackages(normalized);
          const cached = readCachedConfig();
          if (cached) {
            writeCachedConfig({ ...cached, packages: normalized });
          }
        }
      },
      () => {}
    );

    return () => {
      unsubSite();
      unsubPackages();
    };
  }, [refreshSiteConfig]);

  useEffect(() => {
    if (siteSettings.siteName) {
      document.title = `${siteSettings.siteName} — Private Sri Lankan Matrimonial Proposals`;
    }
    if (siteSettings.faviconUrl) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = siteSettings.faviconUrl;
    }
  }, [siteSettings.siteName, siteSettings.faviconUrl]);

  return (
    <SiteConfigContext.Provider
      value={{
        siteSettings,
        packages,
        reviews,
        loadingConfig,
        refreshSiteConfig,
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
};

export function useSiteConfig(): SiteConfigContextValue {
  const ctx = useContext(SiteConfigContext);
  if (!ctx) throw new Error('useSiteConfig must be used inside SiteConfigProvider');
  return ctx;
}
