import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import {
  Edit3,
  LogOut,
  ArrowRight,
  AlertTriangle,
  EyeOff,
  Eye,
  Sparkles,
  MessageCircle,
  Phone,
  Check,
  XCircle,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  db,
  fetchProtectedContactPhone,
  isProfileFeatured,
} from '../lib/firebase';
import { invalidateDirectoryCache } from '../lib/profileCache';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useAuth } from '../contexts/AuthContext';
import { useProfiles } from '../hooks/useProfiles';
import { ProfileCard } from '../components/ProfileCard';
import { CheckoutModal } from '../components/CheckoutModal';
import { DashboardSkeleton, ProfileGridSkeleton } from '../components/Skeletons';
import { InterestRecord } from '../types';

type DashboardTab = 'overview' | 'requests' | 'recommended' | 'saved';

export const AccountPage: React.FC = () => {
  const { t } = useLanguage();
  const { siteSettings, packages } = useSiteConfig();
  const {
    firebaseUser,
    userRecord,
    myProfile,
    loadingAuth,
    hasActivePaidPlan,
    effectiveContactLimit,
    effectiveRequestLimit,
    remainingContactUnlocks,
    remainingRequests,
    sentRequests,
    receivedRequests,
    pendingReceivedCount,
    respondToRequest,
    signOut,
  } = useAuth();
  const { profiles, loading: loadingProfiles } = useProfiles();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [togglingPause, setTogglingPause] = useState(false);
  const [busyReqId, setBusyReqId] = useState<string | null>(null);
  const [requestMsg, setRequestMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [acceptedPhones, setAcceptedPhones] = useState<Record<string, string>>({});

  const [checkoutOrder, setCheckoutOrder] = useState<{
    title: string;
    limitSummary?: string;
    amountLkr: number;
    whatsappMessage: string;
  } | null>(null);

  const isMutualMode = siteSettings.connectionMode === 'mutual_request';

  // Fetch protected phone numbers for mutually accepted requests so both members can Call / WhatsApp inline
  useEffect(() => {
    const acceptedPartnerIds = new Set<string>();
    for (const r of receivedRequests) {
      if (r.status === 'accepted') acceptedPartnerIds.add(r.fromUid);
    }
    for (const r of sentRequests) {
      if (r.status === 'accepted') acceptedPartnerIds.add(r.toProfileId || r.toUid);
    }
    if (acceptedPartnerIds.size === 0) return;

    let active = true;
    const profileMap = new Map(profiles.map((p) => [p.id, p]));

    Promise.all(
      Array.from(acceptedPartnerIds).map(async (partnerId) => {
        const fallback = profileMap.get(partnerId)?.contactPhone || '';
        const phone = await fetchProtectedContactPhone(partnerId, fallback);
        return [partnerId, phone] as const;
      })
    ).then((entries) => {
      if (!active) return;
      const nextMap: Record<string, string> = {};
      for (const [partnerId, phone] of entries) {
        if (phone) nextMap[partnerId] = phone;
      }
      setAcceptedPhones(nextMap);
    });

    return () => {
      active = false;
    };
  }, [receivedRequests, sentRequests, profiles]);

  // Saved / Shortlisted Profiles
  const savedProfiles = useMemo(() => {
    const ids = new Set(userRecord?.savedProfileIds || []);
    return profiles.filter((p) => ids.has(p.id) && !p.isPaused);
  }, [profiles, userRecord?.savedProfileIds]);

  // "Recommended for You" based on saved Partner Preferences + strict opposite-gender filtering
  const recommendedProfiles = useMemo(() => {
    const prefs = myProfile?.partnerPreferences;
    const viewerGender = myProfile?.gender || userRecord?.gender;
    return profiles.filter((p) => {
      if (p.isPaused) return false;
      if (firebaseUser && p.uid === firebaseUser.uid) return false;
      // Match opposite gender automatically when logged-in user has a defined gender
      if (viewerGender && p.gender === viewerGender) return false;
      if (prefs) {
        if (prefs.minAge && p.age < prefs.minAge) return false;
        if (prefs.maxAge && p.age > prefs.maxAge) return false;
        if (prefs.preferredReligion && p.religion !== prefs.preferredReligion) return false;
        if (prefs.preferredEducation && p.education !== prefs.preferredEducation) return false;
        if (
          prefs.preferredDistricts &&
          prefs.preferredDistricts.length > 0 &&
          !prefs.preferredDistricts.includes(p.district)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [profiles, myProfile, userRecord?.gender, firebaseUser]);

  // Auto-Expiry Notification Check (Paid plan expiring in <= 3 days or already expired)
  const expiryAlert = useMemo(() => {
    if (!userRecord || userRecord.subscriptionPlanId === 'free') return null;
    if (!userRecord.subscriptionExpiry) return null;
    const msLeft = new Date(userRecord.subscriptionExpiry).getTime() - Date.now();
    const daysLeft = Math.ceil(msLeft / (1000 * 60 * 60 * 24));
    if (daysLeft <= 3) {
      return {
        expired: daysLeft <= 0,
        daysLeft: Math.max(0, daysLeft),
        planName: userRecord.subscriptionPlanName,
      };
    }
    return null;
  }, [userRecord]);

  if (loadingAuth) {
    return <DashboardSkeleton />;
  }

  if (!firebaseUser || !userRecord) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center sm:px-6">
        <div className="border border-[#E6DFD3] bg-white p-8">
          <h1 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
            {t.accountTitle}
          </h1>
          <p className="mt-2 text-sm text-[#5E554E]">{t.authSubtitle}</p>
          <Link
            to="/auth?next=/account"
            className="mt-6 inline-flex min-h-[46px] items-center bg-[#6B1D2F] px-6 py-3 text-sm font-medium text-white"
          >
            {t.navSignIn}
          </Link>
        </div>
      </div>
    );
  }

  const primaryQuotaBanner = isMutualMode
    ? t.requestsRemainingMsg
        .replace('{x}', String(remainingRequests))
        .replace('{y}', String(effectiveRequestLimit))
    : t.unlocksRemainingMsg
        .replace('{x}', String(remainingContactUnlocks))
        .replace('{y}', String(effectiveContactLimit));

  const handleTogglePause = async () => {
    if (!myProfile) return;
    setTogglingPause(true);
    try {
      await updateDoc(doc(db, 'profiles', myProfile.id), {
        isPaused: !myProfile.isPaused,
        updatedAt: new Date().toISOString(),
      });
      invalidateDirectoryCache();
    } finally {
      setTogglingPause(false);
    }
  };

  const handleDecision = async (req: InterestRecord, decision: 'accepted' | 'declined') => {
    setRequestMsg(null);
    setBusyReqId(req.id);
    try {
      const res = await respondToRequest(req.id, decision);
      if (res.ok) {
        setRequestMsg({
          type: 'ok',
          text:
            decision === 'accepted'
              ? `${req.fromProfileCode} — ${t.mutualConnectedLabel}`
              : `${req.fromProfileCode} — ${t.requestDeclinedLabel}`,
        });
      } else {
        setRequestMsg({ type: 'err', text: res.reason || 'Could not update request.' });
      }
    } catch (err) {
      setRequestMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not update request.',
      });
    } finally {
      setBusyReqId(null);
    }
  };

  const openRenewCheckout = () => {
    const matched = packages.find((p) => p.id === userRecord.subscriptionPlanId);
    const price = matched?.priceLkr || 2500;
    const planLabel = matched?.name || userRecord.subscriptionPlanName;
    const reqLimit = matched?.requestLimit ?? matched?.interestLimit ?? effectiveRequestLimit;
    const unlockLimit = matched?.contactUnlockLimit ?? effectiveContactLimit;
    setCheckoutOrder({
      title: `Renew ${planLabel} Membership`,
      limitSummary: isMutualMode
        ? t.checkoutIncludesRequests.replace('{n}', String(reqLimit))
        : t.checkoutIncludesUnlocks.replace('{n}', String(unlockLimit)),
      amountLkr: price,
      whatsappMessage: [
        `Hello ${siteSettings.siteName},`,
        `I would like to renew my ${planLabel} membership.`,
        `Profile ID: ${userRecord.profileCode}`,
        `Amount: LKR ${price.toLocaleString()}`,
        `Please confirm activation upon reviewing my transfer slip.`,
      ].join('\n'),
    });
  };

  const openBoostCheckout = () => {
    const boostPrice = siteSettings.boostPriceLkr || 1500;
    setCheckoutOrder({
      title: t.boostTitle,
      amountLkr: boostPrice,
      whatsappMessage: [
        `Hello ${siteSettings.siteName},`,
        `I would like to activate the 7-Day Featured Profile Boost.`,
        `Profile ID: ${userRecord.profileCode}`,
        `Amount: LKR ${boostPrice.toLocaleString()}`,
      ].join('\n'),
    });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const renderStatusBadge = (status: InterestRecord['status']) => {
    if (status === 'accepted') {
      return (
        <span className="inline-flex items-center gap-1 border border-[#15803D]/30 bg-[#15803D]/5 px-2 py-0.5 text-[11px] font-medium text-[#15803D]">
          <CheckCircle2 className="h-3 w-3" />
          <span>{t.statusAccepted}</span>
        </span>
      );
    }
    if (status === 'declined') {
      return (
        <span className="inline-flex items-center gap-1 border border-[#E6DFD3] bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#8A7F76]">
          <XCircle className="h-3 w-3" />
          <span>{t.statusDeclined}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 border border-[#B89352]/40 bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#B89352]">
        <Clock className="h-3 w-3" />
        <span>{t.statusPending}</span>
      </span>
    );
  };

  const totalRequestsCount = receivedRequests.length + sentRequests.length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Auto-Expiry Notification Banner (<= 3 days remaining or expired) */}
      {expiryAlert && (
        <div className="mb-6 flex flex-col justify-between gap-4 border border-[#6B1D2F] bg-[#6B1D2F] px-5 py-4 text-white sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#E6DFD3]" />
            <p className="text-sm font-medium leading-snug">
              {expiryAlert.expired
                ? t.expiryBannerExpired.replace('{plan}', expiryAlert.planName)
                : t.expiryBannerSoon
                    .replace('{plan}', expiryAlert.planName)
                    .replace('{days}', String(expiryAlert.daysLeft))}
            </p>
          </div>
          <button
            type="button"
            onClick={openRenewCheckout}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 bg-white px-4 py-2 text-xs font-semibold text-[#6B1D2F] hover:bg-[#FAF7F2]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>{t.renewWhatsAppBtn}</span>
          </button>
        </div>
      )}

      {/* Dashboard Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD3] pb-6">
        <div>
          <p className="text-xs text-[#8A7F76]">{t.accountTitle}</p>
          <h1 className="font-mono mt-1 text-3xl font-semibold tabular-nums text-[#1F1A17]">
            {userRecord.profileCode}
          </h1>
          <p className="mt-1 text-xs text-[#5E554E]">
            {userRecord.phone || userRecord.email}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex min-h-[42px] items-center gap-2 border border-[#E6DFD3] bg-white px-4 py-2 text-xs font-medium text-[#5E554E] hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>{t.navSignOut}</span>
        </button>
      </div>

      {/* Dashboard Segmented Tabs */}
      <div className="mt-6 flex flex-wrap gap-1 border-b border-[#E6DFD3] pb-4 text-xs">
        {(
          [
            { id: 'overview', label: t.tabOverview, badge: 0 },
            {
              id: 'requests',
              label: `${t.tabRequests} (${totalRequestsCount})`,
              badge: pendingReceivedCount,
            },
            {
              id: 'recommended',
              label: `${t.tabRecommended} (${recommendedProfiles.length})`,
              badge: 0,
            },
            { id: 'saved', label: `${t.tabSaved} (${savedProfiles.length})`, badge: 0 },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 whitespace-nowrap border px-4 py-2.5 font-medium transition-colors ${
              activeTab === tab.id
                ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                : 'border-[#E6DFD3] bg-white text-[#5E554E] hover:border-[#6B1D2F] hover:text-[#1F1A17]'
            }`}
          >
            <span>{tab.label}</span>
            {tab.badge > 0 && (
              <span
                className={`px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                  activeTab === tab.id
                    ? 'bg-white text-[#6B1D2F]'
                    : 'bg-[#6B1D2F] text-white'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Subscription Status */}
            <div className="border border-[#E6DFD3] bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-editorial text-lg font-semibold text-[#1F1A17]">
                  {t.mySubscriptionTitle}
                </h2>
                <span className="text-[11px] text-[#8A7F76]">
                  {isMutualMode ? t.connectionModeMutualBadge : t.connectionModeDirectBadge}
                </span>
              </div>

              <div className="mt-4 border border-[#E6DFD3] bg-[#FAF7F2] px-4 py-3 text-xs font-medium text-[#1F1A17]">
                {primaryQuotaBanner}
              </div>

              <dl className="mt-3 divide-y divide-[#E6DFD3] text-sm">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#8A7F76]">{t.currentPlanLabel}</dt>
                  <dd className="font-semibold text-[#6B1D2F]">
                    {userRecord.subscriptionPlanName}
                  </dd>
                </div>
                {!isMutualMode && (
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#8A7F76]">{t.unlocksRemaining}</dt>
                    <dd className="font-mono font-semibold tabular-nums text-[#1F1A17]">
                      {remainingContactUnlocks} / {effectiveContactLimit}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#8A7F76]">
                    {isMutualMode ? t.maxRequestsAllowedLabel : t.interestsRemaining}
                  </dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#1F1A17]">
                    {remainingRequests} / {effectiveRequestLimit}
                  </dd>
                </div>
                {userRecord.subscriptionExpiry && hasActivePaidPlan && (
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#8A7F76]">{t.expiresOn}</dt>
                    <dd className="tabular-nums text-[#1F1A17]">
                      {new Date(userRecord.subscriptionExpiry).toLocaleDateString()}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link
                  to="/packages"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B1D2F] hover:underline"
                >
                  <span>{t.packagesTitle}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {myProfile && !isProfileFeatured(myProfile.featuredUntil) && (
                  <button
                    type="button"
                    onClick={openBoostCheckout}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B89352] hover:underline"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{t.boostTitle}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Live Profile Control Card */}
            <div className="flex flex-col justify-between border border-[#E6DFD3] bg-white p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-editorial text-lg font-semibold text-[#1F1A17]">
                    {myProfile ? t.ownProfileBadge : t.createProfileTitle}
                  </h2>
                  {myProfile?.isPaused && (
                    <span className="text-xs font-medium text-[#6B1D2F]">
                      {t.profilePausedBadge}
                    </span>
                  )}
                </div>

                {myProfile ? (
                  <div className="mt-4 space-y-1.5 text-sm text-[#5E554E]">
                    <p className="font-mono font-medium text-[#1F1A17]">
                      {myProfile.profileCode} · {myProfile.age} {t.yearsShort}
                    </p>
                    <p>
                      {myProfile.district} · {myProfile.religion}
                    </p>
                    <p>{myProfile.profession}</p>
                    <p className="pt-1 text-xs text-[#8A7F76]">
                      {myProfile.photoPrivacy === 'locked'
                        ? t.photoPrivacyLocked
                        : t.photoPrivacyPublic}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-[#5E554E]">
                    {t.createProfileSubtitle}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  to="/create-profile"
                  className="inline-flex min-h-[42px] items-center gap-2 bg-[#6B1D2F] px-4 py-2 text-xs font-medium text-white hover:bg-[#541524]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>{myProfile ? t.editMyProfileBtn : t.publishProfileBtn}</span>
                </Link>
                {myProfile && (
                  <>
                    <Link
                      to={`/proposals/${myProfile.id}`}
                      className="inline-flex min-h-[42px] items-center border border-[#E6DFD3] px-4 py-2 text-xs font-medium text-[#1F1A17] hover:border-[#6B1D2F]"
                    >
                      {t.viewProfile}
                    </Link>
                    <button
                      type="button"
                      disabled={togglingPause}
                      onClick={handleTogglePause}
                      className="inline-flex min-h-[42px] items-center gap-1.5 border border-[#E6DFD3] bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#5E554E] hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
                    >
                      {myProfile.isPaused ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>Resume Profile</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>Pause Profile</span>
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Quick Preview of Pending Incoming Requests on Overview */}
          {pendingReceivedCount > 0 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-[#B89352] bg-[#FAF7F2] px-5 py-4">
              <p className="text-sm font-medium text-[#1F1A17]">
                {t.receivedRequestsTitle}: <strong>{pendingReceivedCount}</strong> {t.statusPending}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('requests')}
                className="inline-flex min-h-[40px] items-center gap-2 bg-[#6B1D2F] px-4 py-2 text-xs font-medium text-white hover:bg-[#541524]"
              >
                <span>{t.tabRequests}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </>
      )}

      {/* TAB 2: CONNECTION REQUESTS (RECEIVED & SENT) */}
      {activeTab === 'requests' && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
                {t.requestsTabTitle}
              </h2>
              <p className="mt-1 text-xs text-[#5E554E]">{t.requestsTabSubtitle}</p>
            </div>
            <span className="border border-[#E6DFD3] bg-white px-3.5 py-2 text-xs font-medium tabular-nums text-[#1F1A17]">
              {primaryQuotaBanner}
            </span>
          </div>

          {requestMsg && (
            <div
              className={`border px-4 py-3 text-xs ${
                requestMsg.type === 'ok'
                  ? 'border-[#B89352] bg-[#FAF7F2] text-[#1F1A17]'
                  : 'border-[#6B1D2F]/40 bg-[#6B1D2F]/5 text-[#6B1D2F]'
              }`}
            >
              {requestMsg.text}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* RECEIVED REQUESTS */}
            <div className="border border-[#E6DFD3] bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-3">
                <h3 className="font-editorial text-lg font-semibold text-[#1F1A17]">
                  {t.receivedRequestsTitle} ({receivedRequests.length})
                </h3>
              </div>

              {receivedRequests.length === 0 ? (
                <p className="mt-5 text-xs text-[#8A7F76]">{t.noReceivedRequestsYet}</p>
              ) : (
                <ul className="mt-3 divide-y divide-[#E6DFD3] text-sm">
                  {receivedRequests.map((item) => {
                    const phone = acceptedPhones[item.fromUid] || '';
                    const isBusy = busyReqId === item.id;
                    return (
                      <li key={item.id} className="space-y-3 py-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <Link
                                to={`/proposals/${item.fromUid}`}
                                className="font-mono text-base font-semibold text-[#1F1A17] hover:text-[#6B1D2F]"
                              >
                                {item.fromProfileCode}
                              </Link>
                              {renderStatusBadge(item.status)}
                            </div>
                            <p className="mt-0.5 text-xs text-[#8A7F76]">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </p>
                          </div>

                          <Link
                            to={`/proposals/${item.fromUid}`}
                            className="text-xs font-medium text-[#6B1D2F] hover:underline"
                          >
                            {t.viewProfile} →
                          </Link>
                        </div>

                        {item.status === 'pending' && (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDecision(item, 'accepted')}
                              className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#6B1D2F] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#541524] disabled:opacity-60"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>{t.acceptRequestBtn}</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDecision(item, 'declined')}
                              className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#E6DFD3] bg-white px-4 py-1.5 text-xs font-medium text-[#5E554E] hover:border-[#6B1D2F] hover:text-[#6B1D2F] disabled:opacity-60"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>{t.declineRequestBtn}</span>
                            </button>
                          </div>
                        )}

                        {item.status === 'accepted' && phone && (
                          <div className="border border-[#B89352]/50 bg-[#FAF7F2] px-3.5 py-3">
                            <p className="font-mono text-sm font-semibold tabular-nums text-[#1F1A17]">
                              {phone}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                              <a
                                href={`tel:${phone.replace(/\s+/g, '')}`}
                                className="inline-flex min-h-[36px] items-center gap-1.5 bg-[#6B1D2F] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#541524]"
                              >
                                <Phone className="h-3.5 w-3.5" />
                                <span>{t.callNow}</span>
                              </a>
                              <a
                                href={buildWhatsAppUrl(
                                  phone,
                                  `Hello, I accepted your connection request (${item.fromProfileCode}) on ${siteSettings.siteName}.`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#1F1A17]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#1F1A17] hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
                              >
                                <MessageCircle className="h-3.5 w-3.5 text-[#6B1D2F]" />
                                <span>{t.chatOnWhatsApp}</span>
                              </a>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* SENT REQUESTS */}
            <div className="border border-[#E6DFD3] bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-3">
                <h3 className="font-editorial text-lg font-semibold text-[#1F1A17]">
                  {t.sentRequestsTitle} ({sentRequests.length})
                </h3>
              </div>

              {sentRequests.length === 0 ? (
                <p className="mt-5 text-xs text-[#8A7F76]">{t.noSentRequestsYet}</p>
              ) : (
                <ul className="mt-3 divide-y divide-[#E6DFD3] text-sm">
                  {sentRequests.map((item) => {
                    const partnerId = item.toProfileId || item.toUid;
                    const phone = acceptedPhones[partnerId] || '';
                    return (
                      <li key={item.id} className="space-y-3 py-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <Link
                                to={`/proposals/${partnerId}`}
                                className="font-mono text-base font-semibold text-[#1F1A17] hover:text-[#6B1D2F]"
                              >
                                {item.toProfileCode || partnerId}
                              </Link>
                              {renderStatusBadge(item.status)}
                            </div>
                            <p className="mt-0.5 text-xs text-[#8A7F76]">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </p>
                          </div>

                          <Link
                            to={`/proposals/${partnerId}`}
                            className="text-xs font-medium text-[#6B1D2F] hover:underline"
                          >
                            {t.viewProfile} →
                          </Link>
                        </div>

                        {item.status === 'accepted' && phone && (
                          <div className="border border-[#B89352]/50 bg-[#FAF7F2] px-3.5 py-3">
                            <p className="font-mono text-sm font-semibold tabular-nums text-[#1F1A17]">
                              {phone}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                              <a
                                href={`tel:${phone.replace(/\s+/g, '')}`}
                                className="inline-flex min-h-[36px] items-center gap-1.5 bg-[#6B1D2F] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#541524]"
                              >
                                <Phone className="h-3.5 w-3.5" />
                                <span>{t.callNow}</span>
                              </a>
                              <a
                                href={buildWhatsAppUrl(
                                  phone,
                                  `Hello, thank you for accepting my connection request on ${siteSettings.siteName} (${userRecord.profileCode}).`
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#1F1A17]/20 bg-white px-3 py-1.5 text-xs font-medium text-[#1F1A17] hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
                              >
                                <MessageCircle className="h-3.5 w-3.5 text-[#6B1D2F]" />
                                <span>{t.chatOnWhatsApp}</span>
                              </a>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RECOMMENDED FOR YOU */}
      {activeTab === 'recommended' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
                {t.recommendedTitle}
              </h2>
              <p className="mt-1 text-xs text-[#5E554E]">{t.recommendedSubtitle}</p>
            </div>
            <Link
              to="/create-profile"
              className="text-xs font-medium text-[#6B1D2F] hover:underline"
            >
              {t.preferencesTitle} →
            </Link>
          </div>

          {loadingProfiles ? (
            <div className="mt-6">
              <ProfileGridSkeleton count={3} columns="3" />
            </div>
          ) : recommendedProfiles.length === 0 ? (
            <div className="mt-6 border border-[#E6DFD3] bg-white px-6 py-12 text-center">
              <p className="text-sm text-[#5E554E]">{t.noRecommendedYet}</p>
              <Link
                to="/create-profile"
                className="mt-4 inline-flex bg-[#6B1D2F] px-5 py-2.5 text-xs font-medium text-white"
              >
                {t.editMyProfileBtn}
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recommendedProfiles.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SAVED SHORTLIST */}
      {activeTab === 'saved' && (
        <div className="mt-6">
          <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
            {t.savedTitle}
          </h2>

          {loadingProfiles ? (
            <div className="mt-6">
              <ProfileGridSkeleton count={3} columns="3" />
            </div>
          ) : savedProfiles.length === 0 ? (
            <div className="mt-6 border border-[#E6DFD3] bg-white px-6 py-12 text-center">
              <p className="text-sm text-[#5E554E]">{t.noSavedYet}</p>
              <Link
                to="/proposals"
                className="mt-4 inline-flex bg-[#6B1D2F] px-5 py-2.5 text-xs font-medium text-white"
              >
                {t.heroPrimaryCta}
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {savedProfiles.map((profile) => (
                <ProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bank Details + WhatsApp Checkout Modal */}
      <CheckoutModal
        open={Boolean(checkoutOrder)}
        onClose={() => setCheckoutOrder(null)}
        itemTitle={checkoutOrder?.title || ''}
        limitSummary={checkoutOrder?.limitSummary}
        amountLkr={checkoutOrder?.amountLkr || 0}
        profileCode={userRecord.profileCode}
        whatsappMessage={checkoutOrder?.whatsappMessage || ''}
      />
    </div>
  );
};

