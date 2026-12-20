import React, { useEffect, useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { Upload, Check, Building2, MessageCircle } from 'lucide-react';
import { db, normalizeSriLankanPhone } from '../../lib/firebase';
import { compressAndUploadImage, compressImageClientSide } from '../../lib/imageCompression';
import { useSiteConfig } from '../../contexts/SiteConfigContext';

interface SiteSettingsTabProps {
  isAdmin: boolean;
}

export const SiteSettingsTab: React.FC<SiteSettingsTabProps> = ({ isAdmin }) => {
  const { siteSettings, refreshSiteConfig } = useSiteConfig();

  // Admin-only Branding state (`settings/branding`)
  const [siteName, setSiteName] = useState(siteSettings.siteName);
  const [logoUrl, setLogoUrl] = useState(siteSettings.logoUrl);
  const [faviconUrl, setFaviconUrl] = useState(siteSettings.faviconUrl);
  const [savingBranding, setSavingBranding] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState<'logo' | 'favicon' | null>(null);
  const [brandingStatus, setBrandingStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Staff Operational state (`settings/operations`) — WhatsApp, Boost Price & Bank Details
  const [whatsappNumber, setWhatsappNumber] = useState(siteSettings.whatsappNumber);
  const [boostPriceLkr, setBoostPriceLkr] = useState(siteSettings.boostPriceLkr);
  const [bankName, setBankName] = useState(siteSettings.bankDetails.bankName);
  const [bankBranch, setBankBranch] = useState(siteSettings.bankDetails.bankBranch);
  const [accountName, setAccountName] = useState(siteSettings.bankDetails.accountName);
  const [accountNumber, setAccountNumber] = useState(siteSettings.bankDetails.accountNumber);
  const [savingOps, setSavingOps] = useState(false);
  const [opsStatus, setOpsStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setSiteName(siteSettings.siteName);
    setLogoUrl(siteSettings.logoUrl);
    setFaviconUrl(siteSettings.faviconUrl);
    setWhatsappNumber(siteSettings.whatsappNumber);
    setBoostPriceLkr(siteSettings.boostPriceLkr);
    setBankName(siteSettings.bankDetails.bankName);
    setBankBranch(siteSettings.bankDetails.bankBranch);
    setAccountName(siteSettings.bankDetails.accountName);
    setAccountNumber(siteSettings.bankDetails.accountNumber);
  }, [siteSettings]);

  const handleAssetUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'logo' | 'favicon'
  ) => {
    if (!isAdmin) return;
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingAsset(kind);
    setBrandingStatus(null);
    const maxDim = kind === 'favicon' ? 128 : 320;

    try {
      const res = await compressAndUploadImage(file, `site/${kind}`, {
        maxWidthOrHeight: maxDim,
        maxSizeMB: 0.1,
        initialQuality: 0.72,
      });
      if (kind === 'logo') setLogoUrl(res.url);
      else setFaviconUrl(res.url);
      setBrandingStatus({
        type: 'ok',
        text: `${kind === 'logo' ? 'Logo' : 'Favicon'} compressed to WebP (${res.originalSizeKB} KB → ${res.compressedSizeKB} KB). Save branding to publish.`,
      });
    } catch {
      try {
        const compressed = await compressImageClientSide(file, {
          maxWidthOrHeight: maxDim,
          maxSizeMB: 0.08,
          initialQuality: 0.72,
        });
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Read error'));
          reader.readAsDataURL(compressed.blob);
        });
        URL.revokeObjectURL(compressed.previewUrl);
        if (kind === 'logo') setLogoUrl(dataUrl);
        else setFaviconUrl(dataUrl);
        setBrandingStatus({
          type: 'ok',
          text: `${kind === 'logo' ? 'Logo' : 'Favicon'} optimized to ${compressed.compressedSizeKB} KB WebP. Save branding to publish.`,
        });
      } catch (err) {
        setBrandingStatus({
          type: 'err',
          text: err instanceof Error ? err.message : 'Asset upload failed.',
        });
      }
    } finally {
      setUploadingAsset(null);
    }
  };

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSavingBranding(true);
    setBrandingStatus(null);
    try {
      const cleanName = siteName.trim() || 'Mangala.lk';
      const now = new Date().toISOString();
      await setDoc(
        doc(db, 'settings', 'branding'),
        {
          siteName: cleanName,
          logoUrl: logoUrl.trim(),
          faviconUrl: faviconUrl.trim(),
          updatedAt: now,
        },
        { merge: true }
      );
      // Sync legacy settings/site document as well for backwards compatibility
      await setDoc(
        doc(db, 'settings', 'site'),
        {
          siteName: cleanName,
          logoUrl: logoUrl.trim(),
          faviconUrl: faviconUrl.trim(),
          updatedAt: now,
        },
        { merge: true }
      );
      await refreshSiteConfig();
      setBrandingStatus({
        type: 'ok',
        text: 'Site branding saved. Header, favicon, watermark name, and page titles updated live.',
      });
    } catch (err) {
      setBrandingStatus({
        type: 'err',
        text: err instanceof Error ? err.message.replace('Firebase: ', '') : 'Failed to save branding.',
      });
    } finally {
      setSavingBranding(false);
    }
  };

  const handleSaveOperations = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingOps(true);
    setOpsStatus(null);
    try {
      const cleanWhatsApp = normalizeSriLankanPhone(whatsappNumber) || '94777101011';
      const safeBoostPrice = Math.max(0, Number(boostPriceLkr) || 0);
      await setDoc(
        doc(db, 'settings', 'operations'),
        {
          whatsappNumber: cleanWhatsApp,
          boostPriceLkr: safeBoostPrice,
          bankDetails: {
            bankName: bankName.trim(),
            bankBranch: bankBranch.trim(),
            accountName: accountName.trim(),
            accountNumber: accountNumber.trim(),
          },
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      await refreshSiteConfig();
      setOpsStatus({
        type: 'ok',
        text: 'WhatsApp number, boost pricing, and bank transfer details updated live across checkout modals.',
      });
    } catch (err) {
      setOpsStatus({
        type: 'err',
        text:
          err instanceof Error
            ? err.message.replace('Firebase: ', '')
            : 'Failed to save operational settings.',
      });
    } finally {
      setSavingOps(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-editorial text-2xl font-semibold text-[#1F1A17]">
          {isAdmin ? 'Site Settings, WhatsApp & Bank Details' : 'WhatsApp & Bank Transfer Settings'}
        </h2>
        <p className="mt-1 text-xs text-[#5E554E]">
          {isAdmin
            ? 'Manage white-label site branding (Admin-only) alongside live WhatsApp checkout and bank transfer details.'
            : 'Update the active WhatsApp business number, 7-day Featured Boost price, and bank transfer details shown during checkout.'}
        </p>
      </div>

      {/* Operations Card: Visible & Editable by BOTH Admin and Manager */}
      <form
        onSubmit={handleSaveOperations}
        className="max-w-2xl space-y-6 border border-[#E6DFD3] bg-white p-6"
      >
        <div className="flex items-center gap-2 border-b border-[#E6DFD3] pb-3">
          <Building2 className="h-4 w-4 text-[#6B1D2F]" />
          <h3 className="text-sm font-semibold text-[#1F1A17]">
            WhatsApp Business & Bank Transfer Details
          </h3>
        </div>

        {opsStatus && (
          <div
            className={`flex items-center gap-2 border px-4 py-3 text-xs ${
              opsStatus.type === 'ok'
                ? 'border-[#B89352] bg-[#FAF7F2] text-[#1F1A17]'
                : 'border-[#6B1D2F]/40 bg-[#6B1D2F]/5 text-[#6B1D2F]'
            }`}
          >
            {opsStatus.type === 'ok' && <Check className="h-4 w-4 text-[#6B1D2F]" />}
            <span>{opsStatus.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-[#1F1A17]">
              <MessageCircle className="h-3.5 w-3.5 text-[#6B1D2F]" />
              <span>WhatsApp Business Number</span>
            </label>
            <input
              type="tel"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="94777101011"
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 font-mono text-sm tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#8A7F76]">
              Format: 947XXXXXXXX (checkout, renewals & Forgot PIN)
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              7-Day Featured Boost Price (LKR)
            </label>
            <input
              type="number"
              min={0}
              step={100}
              required
              value={boostPriceLkr}
              onChange={(e) => setBoostPriceLkr(Number(e.target.value))}
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 font-mono text-sm tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#8A7F76]">
              Shown on Packages & Account boost checkout
            </p>
          </div>
        </div>

        <div className="border-t border-[#E6DFD3] pt-5">
          <p className="text-xs font-semibold text-[#1F1A17]">
            Bank Account Details (Displayed with Copy buttons in Checkout Modal)
          </p>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5E554E]">Bank Name</label>
              <input
                type="text"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Commercial Bank of Ceylon PLC"
                className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E554E]">Branch</label>
              <input
                type="text"
                required
                value={bankBranch}
                onChange={(e) => setBankBranch(e.target.value)}
                placeholder="Colombo 07 (Cinnamon Gardens)"
                className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E554E]">Account Name</label>
              <input
                type="text"
                required
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="Mangala Services (Pvt) Ltd"
                className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E554E]">Account Number</label>
              <input
                type="text"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="1000 4582 9910"
                className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 font-mono text-sm tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-[#E6DFD3] pt-5">
          <button
            type="submit"
            disabled={savingOps}
            className="min-h-[44px] bg-[#6B1D2F] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#541524] disabled:opacity-60"
          >
            {savingOps ? 'Saving...' : 'Save WhatsApp & Bank Details'}
          </button>
        </div>
      </form>

      {/* Admin-Only White-Label Site Branding Card — NEVER rendered for Managers */}
      {isAdmin && (
        <form
          onSubmit={handleSaveBranding}
          className="max-w-2xl space-y-6 border border-[#E6DFD3] bg-white p-6"
        >
          <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-3">
            <h3 className="text-sm font-semibold text-[#1F1A17]">
              Site Branding (Admin Only)
            </h3>
            <span className="border border-[#B89352]/40 bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#6B1D2F]">
              Restricted from Managers
            </span>
          </div>

          {brandingStatus && (
            <div
              className={`flex items-center gap-2 border px-4 py-3 text-xs ${
                brandingStatus.type === 'ok'
                  ? 'border-[#B89352] bg-[#FAF7F2] text-[#1F1A17]'
                  : 'border-[#6B1D2F]/40 bg-[#6B1D2F]/5 text-[#6B1D2F]'
              }`}
            >
              {brandingStatus.type === 'ok' && <Check className="h-4 w-4 text-[#6B1D2F]" />}
              <span>{brandingStatus.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              Site Name (Header, Legal Pages & Automatic Photo Watermark)
            </label>
            <input
              type="text"
              required
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Logo Upload / URL */}
          <div className="border-t border-[#E6DFD3] pt-5">
            <label className="block text-xs font-medium text-[#1F1A17]">
              Site Logo (Compressed WebP Upload or URL)
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {logoUrl && (
                <img
                  src={logoUrl}
                  alt="Site logo preview"
                  referrerPolicy="no-referrer"
                  className="h-11 w-11 border border-[#E6DFD3] bg-[#FAF7F2] object-contain p-1"
                />
              )}
              <input
                type="text"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://... or upload image"
                className="h-11 flex-1 border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-xs text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              />
              <label className="inline-flex h-11 cursor-pointer items-center gap-2 border border-[#6B1D2F] px-4 text-xs font-medium text-[#6B1D2F] hover:bg-[#6B1D2F] hover:text-white">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingAsset === 'logo' ? 'Optimizing...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingAsset !== null}
                  onChange={(e) => handleAssetUpload(e, 'logo')}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Favicon Upload / URL */}
          <div className="border-t border-[#E6DFD3] pt-5">
            <label className="block text-xs font-medium text-[#1F1A17]">
              Favicon (Compressed WebP Upload or URL)
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {faviconUrl && (
                <img
                  src={faviconUrl}
                  alt="Favicon preview"
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 border border-[#E6DFD3] bg-[#FAF7F2] object-contain p-1"
                />
              )}
              <input
                type="text"
                value={faviconUrl}
                onChange={(e) => setFaviconUrl(e.target.value)}
                placeholder="https://... or upload favicon"
                className="h-11 flex-1 border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-xs text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              />
              <label className="inline-flex h-11 cursor-pointer items-center gap-2 border border-[#6B1D2F] px-4 text-xs font-medium text-[#6B1D2F] hover:bg-[#6B1D2F] hover:text-white">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingAsset === 'favicon' ? 'Optimizing...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingAsset !== null}
                  onChange={(e) => handleAssetUpload(e, 'favicon')}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="border-t border-[#E6DFD3] pt-5">
            <button
              type="submit"
              disabled={savingBranding || uploadingAsset !== null}
              className="min-h-[44px] bg-[#6B1D2F] px-6 py-2.5 text-xs font-medium text-white hover:bg-[#541524] disabled:opacity-60"
            >
              {savingBranding ? 'Saving...' : 'Save Site Branding'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
