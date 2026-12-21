import React, { useEffect, useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { Plus, Trash2, Check } from 'lucide-react';
import { db } from '../../lib/firebase';
import { useSiteConfig } from '../../contexts/SiteConfigContext';
import { SubscriptionPackage } from '../../types';

export const PackageManagerTab: React.FC = () => {
  const { packages, siteSettings, refreshSiteConfig } = useSiteConfig();
  const [items, setItems] = useState<SubscriptionPackage[]>(packages);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setItems(packages);
  }, [packages]);

  const updateItem = (index: number, patch: Partial<SubscriptionPackage>) => {
    setItems((prev) => prev.map((pkg, i) => (i === index ? { ...pkg, ...patch } : pkg)));
  };

  const addPackage = () => {
    const id = `plan_${Date.now()}`;
    setItems((prev) => [
      ...prev,
      {
        id,
        name: 'Platinum',
        priceLkr: 8500,
        durationDays: 180,
        contactUnlockLimit: 100,
        requestLimit: 300,
        interestLimit: 300,
        features: ['Full access to locked photos & voice bios', 'Priority WhatsApp activation'],
        active: true,
        highlighted: false,
      },
    ]);
  };

  const removePackage = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const normalizedItems = items.map((pkg) => {
        const safeReq = Math.max(0, Number(pkg.requestLimit ?? pkg.interestLimit) || 0);
        const safeUnlock = Math.max(0, Number(pkg.contactUnlockLimit) || 0);
        return {
          ...pkg,
          contactUnlockLimit: safeUnlock,
          requestLimit: safeReq,
          interestLimit: safeReq,
        };
      });
      await setDoc(doc(db, 'settings', 'packages'), {
        items: normalizedItems,
        updatedAt: new Date().toISOString(),
      });
      await refreshSiteConfig();
      setFeedback({
        type: 'ok',
        text: 'Subscription packages & dynamic limits updated live across pricing, checkout, and member dashboards.',
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Failed to save packages.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
            Subscription Packages
          </h2>
          <p className="mt-1 text-xs text-[#5E554E]">
            Configure LKR pricing, validity days, contact unlock limits, and features stored in <code className="font-mono">settings/packages</code>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={addPackage}
            className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#6B1D2F] bg-white px-4 py-2 text-xs font-medium text-[#6B1D2F] hover:bg-[#6B1D2F] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Package</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveAll}
            className="min-h-[40px] bg-[#6B1D2F] px-5 py-2 text-xs font-medium text-white hover:bg-[#541524] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>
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

      <div className="space-y-4">
        {items.map((pkg, idx) => (
          <div key={pkg.id} className="border border-[#E6DFD3] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DFD3] pb-4">
              <div className="flex items-center gap-4">
                <input
                  type="text"
                  value={pkg.name}
                  onChange={(e) => updateItem(idx, { name: e.target.value })}
                  className="font-editorial border border-[#E6DFD3] px-3 py-1.5 text-lg font-semibold text-[#1F1A17] focus:border-[#6B1D2F] focus:outline-none"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#5E554E]">
                  <input
                    type="checkbox"
                    checked={pkg.active}
                    onChange={(e) => updateItem(idx, { active: e.target.checked })}
                    className="h-4 w-4 accent-[#6B1D2F]"
                  />
                  <span>Active on public site</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#5E554E]">
                  <input
                    type="checkbox"
                    checked={Boolean(pkg.highlighted)}
                    onChange={(e) => updateItem(idx, { highlighted: e.target.checked })}
                    className="h-4 w-4 accent-[#6B1D2F]"
                  />
                  <span>Recommended</span>
                </label>
              </div>

              {pkg.id !== 'free' && (
                <button
                  type="button"
                  onClick={() => removePackage(idx)}
                  className="inline-flex items-center gap-1 text-xs text-[#8A7F76] hover:text-[#6B1D2F]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <label className="block text-[11px] font-medium text-[#8A7F76]">
                  Price (LKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={pkg.priceLkr}
                  onChange={(e) => updateItem(idx, { priceLkr: Number(e.target.value) || 0 })}
                  className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 font-mono text-sm tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#8A7F76]">
                  Duration (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  value={pkg.durationDays}
                  onChange={(e) => updateItem(idx, { durationDays: Number(e.target.value) || 30 })}
                  className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 font-mono text-sm tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#8A7F76]">
                  Max Contact Unlocks{' '}
                  {siteSettings.connectionMode === 'direct_unlock' && (
                    <span className="font-semibold text-[#6B1D2F]">(Active Mode)</span>
                  )}
                </label>
                <input
                  type="number"
                  min={0}
                  value={pkg.contactUnlockLimit}
                  onChange={(e) =>
                    updateItem(idx, {
                      contactUnlockLimit: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 font-mono text-sm tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#8A7F76]">
                  Max Connection Requests{' '}
                  {siteSettings.connectionMode === 'mutual_request' && (
                    <span className="font-semibold text-[#6B1D2F]">(Active Mode)</span>
                  )}
                </label>
                <input
                  type="number"
                  min={0}
                  value={pkg.requestLimit ?? pkg.interestLimit}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    updateItem(idx, { requestLimit: val, interestLimit: val });
                  }}
                  className="mt-1 h-10 w-full border border-[#E6DFD3] px-3 font-mono text-sm tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-[11px] font-medium text-[#8A7F76]">
                Features (one per line)
              </label>
              <textarea
                rows={3}
                value={pkg.features.join('\n')}
                onChange={(e) =>
                  updateItem(idx, {
                    features: e.target.value
                      .split('\n')
                      .map((line) => line.trim())
                      .filter(Boolean),
                  })
                }
                className="mt-1 w-full border border-[#E6DFD3] p-2.5 text-xs leading-relaxed text-[#1F1A17] focus:border-[#6B1D2F] focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
