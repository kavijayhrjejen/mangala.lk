import React, { useMemo, useState } from 'react';
import { addDoc, collection, doc, updateDoc } from 'firebase/firestore';
import { Search, X, Check, BadgeCheck, Sparkles } from 'lucide-react';
import { db, isProfileFeatured } from '../../lib/firebase';
import { useSiteConfig } from '../../contexts/SiteConfigContext';
import { useAuth } from '../../contexts/AuthContext';
import { UserRecord } from '../../types';

interface UserManagementTabProps {
  users: UserRecord[];
  isAdmin: boolean;
}

export const UserManagementTab: React.FC<UserManagementTabProps> = ({ users, isAdmin }) => {
  const { packages, siteSettings } = useSiteConfig();
  const { firebaseUser } = useAuth();

  const [queryText, setQueryText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'free' | 'suspended'>('all');
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);

  // Modal edit fields
  const [planId, setPlanId] = useState('free');
  const [expiryDate, setExpiryDate] = useState('');
  const [unlockLimit, setUnlockLimit] = useState(0);
  const [interestLimit, setInterestLimit] = useState(5);
  const [resetUsedUnlocks, setResetUsedUnlocks] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [featuredUntilDate, setFeaturedUntilDate] = useState('');
  const [suspended, setSuspended] = useState(false);

  // Payment recording for Monthly Income & P/L tracker
  const [recordPayment, setRecordPayment] = useState(false);
  const [paymentAmountLkr, setPaymentAmountLkr] = useState(0);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredUsers = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return users.filter((u) => {
      if (!isAdmin && u.role !== 'user') return false;

      const isPaid =
        u.subscriptionPlanId !== 'free' &&
        u.subscriptionStatus === 'active' &&
        (!u.subscriptionExpiry || new Date(u.subscriptionExpiry).getTime() > Date.now());

      if (statusFilter === 'paid' && !isPaid) return false;
      if (statusFilter === 'free' && isPaid) return false;
      if (statusFilter === 'suspended' && !u.suspended) return false;

      if (q) {
        const hay = `${u.profileCode} ${u.displayName} ${u.phone} ${u.email} ${u.uid}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, queryText, statusFilter, isAdmin]);

  const openEditor = (user: UserRecord) => {
    setSelectedUser(user);
    setPlanId(user.subscriptionPlanId || 'free');
    setExpiryDate(user.subscriptionExpiry ? user.subscriptionExpiry.slice(0, 10) : '');
    setUnlockLimit(user.contactUnlockLimit || 0);
    setInterestLimit(user.interestLimit ?? 5);
    setResetUsedUnlocks(false);
    setIsVerified(Boolean(user.isVerified));
    setFeaturedUntilDate(user.featuredUntil ? user.featuredUntil.slice(0, 10) : '');
    setSuspended(Boolean(user.suspended));
    setRecordPayment(false);
    setPaymentAmountLkr(0);
    setFeedback(null);
  };

  const handlePlanChange = (nextPlanId: string) => {
    setPlanId(nextPlanId);
    const matched = packages.find((p) => p.id === nextPlanId);
    if (matched) {
      setUnlockLimit(matched.contactUnlockLimit);
      setInterestLimit(matched.requestLimit ?? matched.interestLimit);
      if (matched.priceLkr > 0) {
        const exp = new Date();
        exp.setDate(exp.getDate() + (matched.durationDays || 30));
        setExpiryDate(exp.toISOString().slice(0, 10));
        setRecordPayment(true);
        setPaymentAmountLkr(matched.priceLkr);
      } else {
        setExpiryDate('');
        setRecordPayment(false);
        setPaymentAmountLkr(0);
      }
    }
  };

  const applySevenDayBoost = () => {
    const base =
      featuredUntilDate && new Date(featuredUntilDate).getTime() > Date.now()
        ? new Date(featuredUntilDate)
        : new Date();
    base.setDate(base.getDate() + 7);
    setFeaturedUntilDate(base.toISOString().slice(0, 10));
    if (!recordPayment) {
      setRecordPayment(true);
      setPaymentAmountLkr(siteSettings.boostPriceLkr || 1500);
    }
  };

  const handleSaveSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setSaving(true);
    setFeedback(null);
    try {
      const matchedPlan = packages.find((p) => p.id === planId);
      const isFreePlan = !matchedPlan || matchedPlan.id === 'free' || matchedPlan.priceLkr === 0;
      const nowIso = new Date().toISOString();
      const featuredIso = featuredUntilDate
        ? new Date(`${featuredUntilDate}T23:59:59.000Z`).toISOString()
        : null;

      const pkgUnlockDefault = matchedPlan?.contactUnlockLimit ?? 0;
      const pkgReqDefault = matchedPlan?.requestLimit ?? matchedPlan?.interestLimit ?? 5;
      const nextUnlockLimit = Number(unlockLimit) || 0;
      const nextRequestLimit = Number(interestLimit) || 0;
      const isCustomOverride =
        nextUnlockLimit !== pkgUnlockDefault || nextRequestLimit !== pkgReqDefault;

      const updatePayload: Record<string, unknown> = {
        subscriptionPlanId: matchedPlan?.id || 'free',
        subscriptionPlanName: matchedPlan?.name || 'Free',
        subscriptionStatus: isFreePlan ? 'free' : 'active',
        subscriptionExpiry: isFreePlan
          ? null
          : expiryDate
            ? new Date(`${expiryDate}T23:59:59.000Z`).toISOString()
            : null,
        contactUnlockLimit: nextUnlockLimit,
        interestLimit: nextRequestLimit,
        customLimitsOverride: isCustomOverride,
        isVerified,
        featuredUntil: featuredIso,
        suspended,
        updatedAt: nowIso,
        upgradedBy: firebaseUser?.email || firebaseUser?.uid || 'staff',
      };

      if (!isFreePlan) {
        updatePayload.lastUpgradedAt = nowIso;
      }
      if (resetUsedUnlocks) {
        updatePayload.contactUnlocksUsed = 0;
        updatePayload.interestsSentCount = 0;
      }

      await updateDoc(doc(db, 'users', selectedUser.uid), updatePayload);

      // Sync Verified badge, Featured Boost, and Suspension to public profile doc
      await updateDoc(doc(db, 'profiles', selectedUser.uid), {
        isVerified,
        featuredUntil: featuredIso,
        ...(suspended ? { isPaused: true } : {}),
        updatedAt: nowIso,
      }).catch(() => {});

      // Log income transaction to Firestore `payments` for Monthly Income & P/L tracking
      if (recordPayment && paymentAmountLkr > 0) {
        const todayDate = nowIso.slice(0, 10);
        await addDoc(collection(db, 'payments'), {
          userId: selectedUser.uid,
          profileCode: selectedUser.profileCode,
          packageId: matchedPlan?.id || 'boost',
          packageName:
            !isFreePlan && matchedPlan
              ? matchedPlan.name
              : '7-Day Featured Boost',
          amountLkr: Number(paymentAmountLkr),
          date: todayDate,
          month: todayDate.slice(0, 7),
          recordedBy: firebaseUser?.email || firebaseUser?.uid || 'staff',
          createdAt: nowIso,
        });
      }

      setFeedback({
        type: 'ok',
        text: `Updated ${selectedUser.profileCode} (${selectedUser.displayName}) — ${matchedPlan?.name || 'Free'}${recordPayment && paymentAmountLkr > 0 ? ` · Recorded LKR ${paymentAmountLkr.toLocaleString()} income` : ''}.`,
      });
      setSelectedUser(null);
    } catch (err) {
      setFeedback({
        type: 'err',
        text:
          err instanceof Error
            ? err.message.replace('Firebase: ', '')
            : 'Failed to update user account.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
          User Management, Verification & Boosts
        </h2>
        <p className="mt-1 text-xs text-[#5E554E]">
          Internal view showing real names alongside MLK Profile IDs. Activate packages (auto-logging income), verify profiles, or extend 7-day Featured boosts.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 border px-4 py-3 text-xs ${
            feedback.type === 'ok'
              ? 'border-[#B89352] bg-[#FAF7F2] text-[#1F1A17]'
              : 'border-[#6B1D2F]/40 bg-[#6B1D2F]/5 text-[#6B1D2F]'
          }`}
        >
          {feedback.type === 'ok' && <Check className="h-4 w-4 text-[#6B1D2F]" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 border border-[#E6DFD3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7F76]" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search Profile ID (MLK-...), Internal Name, Phone, or Email..."
            className="h-10 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 pl-9 pr-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="inline-flex border border-[#E6DFD3] bg-[#FAF7F2] p-0.5 text-xs">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'paid', label: 'Paid' },
              { id: 'free', label: 'Free' },
              { id: 'suspended', label: 'Suspended' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 font-medium transition-colors ${
                statusFilter === tab.id
                  ? 'bg-[#6B1D2F] text-white'
                  : 'text-[#5E554E] hover:text-[#1F1A17]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="border border-[#E6DFD3] bg-white">
        {filteredUsers.length === 0 ? (
          <p className="px-5 py-10 text-center text-xs text-[#8A7F76]">
            No matching member accounts found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6DFD3] bg-[#FAF7F2] text-[#8A7F76]">
                <tr>
                  <th className="px-4 py-3 font-medium">Profile ID</th>
                  <th className="px-4 py-3 font-medium">Internal Name & Contact</th>
                  <th className="px-4 py-3 font-medium">Plan & Unlocks</th>
                  <th className="px-4 py-3 font-medium">Badges</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DFD3]">
                {filteredUsers.map((u) => {
                  const isPaidActive =
                    u.subscriptionPlanId !== 'free' &&
                    u.subscriptionStatus === 'active' &&
                    (!u.subscriptionExpiry ||
                      new Date(u.subscriptionExpiry).getTime() > Date.now());
                  const featured = isProfileFeatured(u.featuredUntil);

                  return (
                    <tr key={u.uid} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-4 py-3 font-mono font-semibold tabular-nums text-[#1F1A17]">
                        {u.profileCode}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#1F1A17]">{u.displayName}</p>
                        <p className="text-[11px] text-[#8A7F76]">
                          {u.phone || u.email}
                          {u.role !== 'user' ? ` · ${u.role}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p
                          className={
                            isPaidActive ? 'font-semibold text-[#6B1D2F]' : 'text-[#5E554E]'
                          }
                        >
                          {u.subscriptionPlanName || 'Free'}
                        </p>
                        <p className="font-mono text-[11px] tabular-nums text-[#8A7F76]">
                          {u.contactUnlocksUsed || 0}/{u.contactUnlockLimit || 0} unlocks
                          {u.subscriptionExpiry
                            ? ` · exp ${new Date(u.subscriptionExpiry).toLocaleDateString()}`
                            : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1 text-[11px]">
                          {u.isVerified && (
                            <span className="inline-flex items-center gap-1 font-medium text-[#15803D]">
                              <BadgeCheck className="h-3.5 w-3.5 text-[#B89352]" />
                              Verified
                            </span>
                          )}
                          {featured && (
                            <span className="inline-flex items-center gap-1 font-medium text-[#B89352]">
                              <Sparkles className="h-3.5 w-3.5" />
                              Featured
                            </span>
                          )}
                          {!u.isVerified && !featured && (
                            <span className="text-[#8A7F76]">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            u.suspended
                              ? 'font-medium text-[#DC2626]'
                              : isPaidActive
                                ? 'font-medium text-[#16A34A]'
                                : 'text-[#5E554E]'
                          }
                        >
                          {u.suspended ? 'Suspended' : isPaidActive ? 'Active Paid' : 'Free'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEditor(u)}
                          className="border border-[#6B1D2F] px-3 py-1.5 text-[11px] font-medium text-[#6B1D2F] transition-colors hover:bg-[#6B1D2F] hover:text-white"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Member Control Modal */}
      {selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#1F1A17]/55 px-4 py-6"
        >
          <div className="my-auto w-full max-w-lg border border-[#E6DFD3] bg-white p-6">
            <div className="flex items-start justify-between border-b border-[#E6DFD3] pb-4">
              <div>
                <p className="font-mono text-xs text-[#8A7F76]">{selectedUser.profileCode}</p>
                <h3 className="font-editorial text-xl font-semibold text-[#1F1A17]">
                  {selectedUser.displayName}
                </h3>
                <p className="text-xs text-[#5E554E]">
                  {selectedUser.phone || selectedUser.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close modal"
                className="p-1 text-[#8A7F76] hover:text-[#1F1A17]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSubscription} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1F1A17]">
                  Subscription Package
                </label>
                <select
                  value={planId}
                  onChange={(e) => handlePlanChange(e.target.value)}
                  className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 text-sm focus:border-[#6B1D2F] focus:outline-none"
                >
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — LKR {p.priceLkr.toLocaleString()} ({p.durationDays} days /{' '}
                      {p.contactUnlockLimit} unlocks)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#1F1A17]">
                    Plan Expiry Date
                  </label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 text-sm tabular-nums focus:border-[#6B1D2F] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1F1A17]">
                    Contact Unlock Limit
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={unlockLimit}
                    onChange={(e) => setUnlockLimit(Number(e.target.value) || 0)}
                    className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 font-mono text-sm tabular-nums focus:border-[#6B1D2F] focus:outline-none"
                  />
                </div>
              </div>

              {/* Featured Boost & Verified Controls */}
              <div className="grid grid-cols-1 gap-3 border-t border-[#E6DFD3] pt-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#1F1A17]">
                    Featured Boost Until
                  </label>
                  <div className="mt-1 flex gap-1.5">
                    <input
                      type="date"
                      value={featuredUntilDate}
                      onChange={(e) => setFeaturedUntilDate(e.target.value)}
                      className="h-10 flex-1 border border-[#E6DFD3] px-2.5 text-xs tabular-nums focus:border-[#6B1D2F] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={applySevenDayBoost}
                      className="shrink-0 border border-[#B89352] bg-[#FAF7F2] px-2.5 text-[11px] font-medium text-[#1F1A17] hover:bg-[#B89352] hover:text-white"
                    >
                      +7d
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1F1A17]">
                    Proposal Interest Limit
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={interestLimit}
                    onChange={(e) => setInterestLimit(Number(e.target.value) || 0)}
                    className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 font-mono text-sm tabular-nums focus:border-[#6B1D2F] focus:outline-none"
                  />
                </div>
              </div>

              {/* Record Income Transaction */}
              <div className="border border-[#E6DFD3] bg-[#FAF7F2] p-3.5 text-xs">
                <label className="flex cursor-pointer items-center gap-2 font-medium text-[#1F1A17]">
                  <input
                    type="checkbox"
                    checked={recordPayment}
                    onChange={(e) => setRecordPayment(e.target.checked)}
                    className="h-4 w-4 accent-[#15803D]"
                  />
                  <span>Record Bank Slip Payment in Monthly Income Tracker</span>
                </label>
                {recordPayment && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <span className="text-[#5E554E]">Amount Received (LKR):</span>
                    <input
                      type="number"
                      min={0}
                      value={paymentAmountLkr}
                      onChange={(e) => setPaymentAmountLkr(Number(e.target.value) || 0)}
                      className="h-9 w-36 border border-[#E6DFD3] bg-white px-2.5 font-mono text-xs tabular-nums focus:border-[#6B1D2F] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-[#E6DFD3] pt-4 text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-[#15803D] font-medium">
                  <input
                    type="checkbox"
                    checked={isVerified}
                    onChange={(e) => setIsVerified(e.target.checked)}
                    className="h-4 w-4 accent-[#15803D]"
                  />
                  <span>Mark Profile as Verified (shows checkmark badge)</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-[#1F1A17]">
                  <input
                    type="checkbox"
                    checked={resetUsedUnlocks}
                    onChange={(e) => setResetUsedUnlocks(e.target.checked)}
                    className="h-4 w-4 accent-[#6B1D2F]"
                  />
                  <span>Reset used contact unlocks counter back to 0</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2 text-[#DC2626]">
                  <input
                    type="checkbox"
                    checked={suspended}
                    onChange={(e) => setSuspended(e.target.checked)}
                    className="h-4 w-4 accent-[#DC2626]"
                  />
                  <span>Suspend this user account</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-[#E6DFD3] pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="h-10 border border-[#E6DFD3] px-4 text-xs font-medium text-[#5E554E] hover:text-[#1F1A17]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="h-10 bg-[#6B1D2F] px-5 text-xs font-medium text-white hover:bg-[#541524] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Activate & Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
