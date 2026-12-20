import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, doc, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { BankDetails, ReviewItem, SiteSettings, SubscriptionPackage } from '../types';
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
}

const SiteConfigContext = createContext<SiteConfigContextValue | undefined>(undefined);

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [branding, setBranding] = useState({
    siteName: DEFAULT_SITE_SETTINGS.siteName,
    logoUrl: DEFAULT_SITE_SETTINGS.logoUrl,
    faviconUrl: DEFAULT_SITE_SETTINGS.faviconUrl,
  });

  const [operations, setOperations] = useState<{
    whatsappNumber: string;
    bankDetails: BankDetails;
    boostPriceLkr: number;
  }>({
    whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber,
    bankDetails: DEFAULT_SITE_SETTINGS.bankDetails,
    boostPriceLkr: DEFAULT_SITE_SETTINGS.boostPriceLkr,
  });

  const [packages, setPackages] = useState<SubscriptionPackage[]>(DEFAULT_PACKAGES);
  const [reviews, setReviews] = useState<ReviewItem[]>(DEFAULT_REVIEWS);
  const [loadingConfig, setLoadingConfig] = useState(true);

  useEffect(() => {
    let settled = 0;
    const done = () => {
      settled += 1;
      if (settled >= 2) setLoadingConfig(false);
    };

    // Legacy settings/site listener for backwards compatibility
    const unsubLegacySite = onSnapshot(
      doc(db, 'settings', 'site'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SiteSettings>;
          setBranding((prev) => ({
            siteName: data.siteName?.trim() || prev.siteName,
            logoUrl: data.logoUrl !== undefined ? data.logoUrl : prev.logoUrl,
            faviconUrl: data.faviconUrl !== undefined ? data.faviconUrl : prev.faviconUrl,
          }));
          setOperations((prev) => ({
            whatsappNumber: data.whatsappNumber?.trim() || prev.whatsappNumber,
            bankDetails: data.bankDetails
              ? { ...prev.bankDetails, ...data.bankDetails }
              : prev.bankDetails,
            boostPriceLkr:
              typeof data.boostPriceLkr === 'number' ? data.boostPriceLkr : prev.boostPriceLkr,
          }));
        }
        done();
      },
      () => done()
    );

    // Dedicated Admin-only branding doc (`settings/branding`)
    const unsubBranding = onSnapshot(
      doc(db, 'settings', 'branding'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SiteSettings>;
          setBranding({
            siteName: data.siteName?.trim() || DEFAULT_SITE_SETTINGS.siteName,
            logoUrl: data.logoUrl || '',
            faviconUrl: data.faviconUrl || '',
          });
        }
      },
      () => {}
    );

    // Dedicated Staff operational settings (`settings/operations`) — WhatsApp + Bank + Boost price
    const unsubOps = onSnapshot(
      doc(db, 'settings', 'operations'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<SiteSettings>;
          setOperations((prev) => ({
            whatsappNumber: data.whatsappNumber?.trim() || prev.whatsappNumber,
            bankDetails: data.bankDetails
              ? {
                  bankName: data.bankDetails.bankName ?? prev.bankDetails.bankName,
                  bankBranch: data.bankDetails.bankBranch ?? prev.bankDetails.bankBranch,
                  accountName: data.bankDetails.accountName ?? prev.bankDetails.accountName,
                  accountNumber: data.bankDetails.accountNumber ?? prev.bankDetails.accountNumber,
                }
              : prev.bankDetails,
            boostPriceLkr:
              typeof data.boostPriceLkr === 'number' ? data.boostPriceLkr : prev.boostPriceLkr,
          }));
        }
      },
      () => {}
    );

    const unsubPackages = onSnapshot(
      doc(db, 'settings', 'packages'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as { items?: SubscriptionPackage[] };
          if (Array.isArray(data.items) && data.items.length > 0) {
            setPackages(data.items);
          }
        }
        done();
      },
      () => done()
    );

    const reviewsQuery = query(collection(db, 'reviews'), orderBy('createdAt', 'desc'));
    const unsubReviews = onSnapshot(
      reviewsQuery,
      (snap) => {
        if (!snap.empty) {
          setReviews(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ReviewItem, 'id'>),
            }))
          );
        } else {
          setReviews(DEFAULT_REVIEWS);
        }
      },
      () => setReviews(DEFAULT_REVIEWS)
    );

    return () => {
      unsubLegacySite();
      unsubBranding();
      unsubOps();
      unsubPackages();
      unsubReviews();
    };
  }, []);

  const siteSettings: SiteSettings = {
    siteName: branding.siteName,
    logoUrl: branding.logoUrl,
    faviconUrl: branding.faviconUrl,
    whatsappNumber: operations.whatsappNumber,
    bankDetails: operations.bankDetails,
    boostPriceLkr: operations.boostPriceLkr,
    tagline: DEFAULT_SITE_SETTINGS.tagline,
  };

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
