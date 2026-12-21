import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, MessageCircle, Sparkles } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useAuth } from '../contexts/AuthContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { CheckoutModal } from '../components/CheckoutModal';
import { SubscriptionPackage } from '../types';

export const PackagesPage: React.FC = () => {
  const { t } = useLanguage();
  const { packages, siteSettings } = useSiteConfig();
  const {
    firebaseUser,
    userRecord,
    hasActivePaidPlan,
    effectiveContactLimit,
    effectiveRequestLimit,
    remainingContactUnlocks,
    remainingRequests,
  } = useAuth();

  const isMutualMode = siteSettings.connectionMode === 'mutual_request';

  useDocumentMeta({
    title: `${t.packagesTitle} — ${siteSettings.siteName}`,
    description: isMutualMode ? t.packagesMutualSubtitle : t.packagesSubtitle,
  });

  const [checkoutOrder, setCheckoutOrder] = useState<{
    title: string;
    limitSummary?: string;
    amountLkr: number;
    whatsappMessage: string;
  } | null>(null);

  const activePackages = packages.filter((pkg) => pkg.active);
  const profileIdText = userRecord?.profileCode || 'New Member';

  const openPackageCheckout = (pkg: SubscriptionPackage) => {
    const reqLimit = pkg.requestLimit ?? pkg.interestLimit;
    const limitSummary = isMutualMode
      ? t.checkoutIncludesRequests.replace('{n}', String(reqLimit))
      : t.checkoutIncludesUnlocks.replace('{n}', String(pkg.contactUnlockLimit));

    const msg = [
      `Hello ${siteSettings.siteName},`,
      `I would like to activate a membership package.`,
      `Profile ID: ${profileIdText}`,
      `Package: ${pkg.name} (LKR ${pkg.priceLkr.toLocaleString()} / ${pkg.durationDays} days)`,
      isMutualMode
        ? `Allowance: Up to ${reqLimit} connection requests`
        : `Allowance: Up to ${pkg.contactUnlockLimit} contact unlocks & ${reqLimit} requests`,
      `I have transferred via bank and am attaching my payment slip.`,
    ].join('\n');

    setCheckoutOrder({
      title: `${pkg.name} Membership (${pkg.durationDays} ${t.daysValidity})`,
      limitSummary,
      amountLkr: pkg.priceLkr,
      whatsappMessage: msg,
    });
  };

  const openBoostCheckout = () => {
    const boostPrice = siteSettings.boostPriceLkr || 1500;
    const msg = [
      `Hello ${siteSettings.siteName},`,
      `I would like to activate the 7-Day Featured Profile Boost.`,
      `Profile ID: ${profileIdText}`,
      `Add-on: 7-Day Featured Boost (LKR ${boostPrice.toLocaleString()})`,
      `I have transferred via bank and am attaching my payment slip.`,
    ].join('\n');

    setCheckoutOrder({
      title: t.boostTitle,
      amountLkr: boostPrice,
      whatsappMessage: msg,
    });
  };

  const quotaStatusText = isMutualMode
    ? t.requestsRemainingMsg
        .replace('{x}', String(remainingRequests))
        .replace('{y}', String(effectiveRequestLimit))
    : t.unlocksRemainingMsg
        .replace('{x}', String(remainingContactUnlocks))
        .replace('{y}', String(effectiveContactLimit));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl border-b border-[#E6DFD3] pb-6">
        <p className="text-xs font-medium tracking-[0.12em] text-[#B89352]">
          {isMutualMode ? t.connectionModeMutualBadge : t.connectionModeDirectBadge}
        </p>
        <h1 className="font-editorial mt-2 text-3xl font-semibold text-[#1F1A17] sm:text-4xl">
          {t.packagesTitle}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#5E554E]">
          {isMutualMode ? t.packagesMutualSubtitle : t.packagesSubtitle}
        </p>
      </div>

      {/* Current Subscription Summary */}
      {userRecord && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-[#E6DFD3] bg-white px-5 py-4 text-xs">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[#5E554E]">
            <span>
              {t.profileCodeLabel}:{' '}
              <strong className="font-mono text-[#1F1A17]">{userRecord.profileCode}</strong>
            </span>
            <span>
              {t.currentPlanLabel}:{' '}
              <strong className="text-[#6B1D2F]">{userRecord.subscriptionPlanName}</strong>
            </span>
            <span className="font-medium tabular-nums text-[#1F1A17]">{quotaStatusText}</span>
          </div>
          {userRecord.subscriptionExpiry && hasActivePaidPlan && (
            <span className="tabular-nums text-[#5E554E]">
              {t.expiresOn}:{' '}
              <strong className="text-[#1F1A17]">
                {new Date(userRecord.subscriptionExpiry).toLocaleDateString()}
              </strong>
            </span>
          )}
        </div>
      )}

      {/* Package Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {activePackages.map((pkg) => {
          const isFree = pkg.priceLkr === 0;
          const reqLimit = pkg.requestLimit ?? pkg.interestLimit;
          const isCurrentPlan =
            userRecord &&
            userRecord.subscriptionPlanId === pkg.id &&
            (isFree || hasActivePaidPlan);

          return (
            <div
              key={pkg.id}
              className={`flex flex-col border bg-white p-6 sm:p-8 ${
                pkg.highlighted ? 'border-[#6B1D2F]' : 'border-[#E6DFD3]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
                  {pkg.name}
                </h2>
                {pkg.highlighted && (
                  <span className="text-xs font-semibold tracking-wide text-[#B89352]">
                    Recommended
                  </span>
                )}
              </div>

              <div className="mt-4 border-b border-[#E6DFD3] pb-5">
                {isFree ? (
                  <p className="font-editorial text-3xl font-semibold text-[#1F1A17]">
                    {t.freeLabel}
                  </p>
                ) : (
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xs font-medium text-[#8A7F76]">LKR</span>
                    <span className="font-editorial text-3xl font-semibold tabular-nums text-[#1F1A17]">
                      {pkg.priceLkr.toLocaleString()}
                    </span>
                    <span className="text-xs tabular-nums text-[#8A7F76]">
                      / {pkg.durationDays} {t.daysValidity}
                    </span>
                  </div>
                )}
              </div>

              <dl className="mt-5 space-y-2 border-b border-[#E6DFD3] pb-5 text-xs">
                {isMutualMode ? (
                  <div className="flex items-center justify-between">
                    <dt className="font-medium text-[#1F1A17]">{t.maxRequestsAllowedLabel}</dt>
                    <dd className="font-mono text-sm font-semibold tabular-nums text-[#6B1D2F]">
                      {reqLimit}
                    </dd>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <dt className="font-medium text-[#1F1A17]">{t.contactUnlocksLabel}</dt>
                      <dd className="font-mono text-sm font-semibold tabular-nums text-[#6B1D2F]">
                        {pkg.contactUnlockLimit}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-[#5E554E]">{t.maxRequestsAllowedLabel}</dt>
                      <dd className="font-mono font-semibold tabular-nums text-[#1F1A17]">
                        {reqLimit}
                      </dd>
                    </div>
                  </>
                )}
              </dl>

              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-[#5E554E]">
                <li className="flex items-start gap-2.5 font-medium text-[#1F1A17]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1D2F]" />
                  <span>
                    {isMutualMode
                      ? t.checkoutIncludesRequests.replace('{n}', String(reqLimit))
                      : t.checkoutIncludesUnlocks.replace('{n}', String(pkg.contactUnlockLimit))}
                  </span>
                </li>
                {pkg.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B89352]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                {isCurrentPlan ? (
                  <div className="flex min-h-[46px] w-full items-center justify-center border border-[#E6DFD3] bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#5E554E]">
                    {t.activePlanBtn}
                  </div>
                ) : isFree ? (
                  <Link
                    to={firebaseUser ? '/create-profile' : '/auth?next=/create-profile'}
                    className="flex min-h-[46px] w-full items-center justify-center border border-[#1F1A17]/25 bg-white px-4 py-2.5 text-xs font-medium text-[#1F1A17] transition-colors hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
                  >
                    {t.navCreateProfile}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => openPackageCheckout(pkg)}
                    className={`flex min-h-[46px] w-full items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium transition-colors ${
                      pkg.highlighted
                        ? 'bg-[#6B1D2F] text-white hover:bg-[#541524]'
                        : 'border border-[#6B1D2F] bg-white text-[#6B1D2F] hover:bg-[#6B1D2F] hover:text-white'
                    }`}
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{t.upgradePayWhatsApp}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Profile Boost Add-on (7 Days Featured) */}
      <div className="mt-10 flex flex-col justify-between gap-6 border border-[#B89352] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#B89352]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.featuredLabel}</span>
          </p>
          <h2 className="font-editorial mt-1.5 text-2xl font-semibold text-[#1F1A17]">
            {t.boostTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5E554E]">{t.boostSubtitle}</p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
          <div className="flex items-baseline gap-1.5">
            <span className="text-xs text-[#8A7F76]">LKR</span>
            <span className="font-editorial text-3xl font-semibold tabular-nums text-[#1F1A17]">
              {(siteSettings.boostPriceLkr || 1500).toLocaleString()}
            </span>
            <span className="text-xs text-[#8A7F76]">/ 7 days</span>
          </div>
          <button
            type="button"
            onClick={openBoostCheckout}
            className="inline-flex min-h-[46px] items-center gap-2 bg-[#6B1D2F] px-6 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#541524]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.boostActionBtn}</span>
          </button>
        </div>
      </div>

      {/* Bank Transfer + WhatsApp Checkout Modal */}
      <CheckoutModal
        open={Boolean(checkoutOrder)}
        onClose={() => setCheckoutOrder(null)}
        itemTitle={checkoutOrder?.title || ''}
        limitSummary={checkoutOrder?.limitSummary}
        amountLkr={checkoutOrder?.amountLkr || 0}
        profileCode={profileIdText}
        whatsappMessage={checkoutOrder?.whatsappMessage || ''}
      />
    </div>
  );
};

