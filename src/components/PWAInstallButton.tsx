import React, { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';
import { useLanguage } from '../contexts/LanguageContext';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useLanguage();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 border border-[#E6DFD3] bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#1F1A17] transition-colors hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
      >
        <Download className="h-3.5 w-3.5 text-[#6B1D2F]" />
        <span>{t.installAppBtn}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 border border-[#E6DFD3] bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#1F1A17] transition-colors hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
        >
          <Download className="h-3.5 w-3.5 text-[#6B1D2F]" />
          <span>{t.installAppBtn}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/50 p-4"
          >
            <div className="w-full max-w-sm border border-[#E6DFD3] bg-white p-6">
              <div className="flex items-center justify-between border-b border-[#E6DFD3] pb-3">
                <h3 className="font-editorial text-lg font-semibold text-[#1F1A17]">
                  Add to Home Screen
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="text-[#8A7F76] hover:text-[#1F1A17]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-[#5E554E]">
                1. Tap the <strong>Share</strong> icon in your Safari browser bar.
                <br />
                2. Scroll down and select <strong>Add to Home Screen</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full bg-[#6B1D2F] py-2.5 text-xs font-medium text-white"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 border border-[#B89352] bg-[#1F1A17] px-3.5 py-2 text-xs font-medium text-[#FAF7F2]"
    >
      Offline mode — viewing cached pages
    </div>
  );
};
