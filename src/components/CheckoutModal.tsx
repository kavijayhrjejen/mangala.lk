import React, { useState } from 'react';
import { Copy, Check, MessageCircle, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { buildWhatsAppUrl } from '../lib/firebase';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  itemTitle: string;
  limitSummary?: string;
  amountLkr: number;
  profileCode: string;
  whatsappMessage: string;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  onClose,
  itemTitle,
  limitSummary,
  amountLkr,
  profileCode,
  whatsappMessage,
}) => {
  const { t } = useLanguage();
  const { siteSettings } = useSiteConfig();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const { bankDetails, whatsappNumber } = siteSettings;
  const waUrl = buildWhatsAppUrl(whatsappNumber, whatsappMessage);

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // clipboard fallback
    }
  };

  const bankRows = [
    { key: 'bankName', label: t.bankNameLabel, value: bankDetails.bankName },
    { key: 'bankBranch', label: t.bankBranchLabel, value: bankDetails.bankBranch },
    { key: 'accountName', label: t.accountNameLabel, value: bankDetails.accountName },
    { key: 'accountNumber', label: t.accountNumberLabel, value: bankDetails.accountNumber },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.checkoutModalTitle}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/55 px-4 py-6"
    >
      <div className="w-full max-w-lg border border-[#E6DFD3] bg-white p-6 sm:p-8">
        <div className="flex items-start justify-between border-b border-[#E6DFD3] pb-4">
          <div>
            <p className="font-mono text-xs tabular-nums text-[#8A7F76]">
              {t.profileCodeLabel}: {profileCode}
            </p>
            <h2 className="font-editorial mt-1 text-xl font-semibold text-[#1F1A17]">
              {t.checkoutModalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-[#8A7F76] hover:text-[#1F1A17]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Selected Order Summary */}
        <div className="mt-4 flex items-baseline justify-between gap-3 border border-[#E6DFD3] bg-[#FAF7F2] px-4 py-3">
          <div>
            <span className="block text-sm font-medium text-[#1F1A17]">{itemTitle}</span>
            {limitSummary && (
              <span className="mt-0.5 block text-xs text-[#5E554E]">{limitSummary}</span>
            )}
          </div>
          <span className="shrink-0 font-mono text-base font-semibold tabular-nums text-[#6B1D2F]">
            LKR {amountLkr.toLocaleString()}
          </span>
        </div>

        {/* Step 1: Dynamic Bank Transfer Details with One-Click Copy */}
        <div className="mt-5">
          <p className="text-xs font-semibold text-[#1F1A17]">{t.bankTransferHeading}</p>

          <dl className="mt-3 divide-y divide-[#E6DFD3] border border-[#E6DFD3] bg-white text-xs">
            {bankRows.map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <dt className="text-[#8A7F76]">{row.label}</dt>
                  <dd
                    className={`mt-0.5 truncate text-sm font-medium text-[#1F1A17] ${
                      row.key === 'accountNumber' ? 'font-mono tabular-nums' : ''
                    }`}
                  >
                    {row.value || '—'}
                  </dd>
                </div>
                {row.value && (
                  <button
                    type="button"
                    onClick={() => copyValue(row.key, row.value)}
                    className="inline-flex shrink-0 items-center gap-1.5 border border-[#E6DFD3] bg-[#FAF7F2] px-2.5 py-1.5 text-[11px] font-medium text-[#1F1A17] transition-colors hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
                  >
                    {copiedKey === row.key ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                        <span>{t.copiedLabel}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{t.copyLabel}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </dl>
        </div>

        {/* Step 2: Open WhatsApp with Pre-filled Message */}
        <div className="mt-6 flex flex-col gap-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#6B1D2F] px-5 py-3 text-xs font-medium text-white transition-colors hover:bg-[#541524]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.proceedWhatsAppBtn}</span>
          </a>
          <p className="text-center text-[11px] text-[#8A7F76]">
            {t.whatsappPaymentNote}
          </p>
        </div>
      </div>
    </div>
  );
};
