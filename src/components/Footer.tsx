import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { buildWhatsAppUrl } from '../lib/firebase';
import { PWAInstallButton } from './PWAInstallButton';

export const Footer: React.FC = () => {
  const { t } = useLanguage();
  const { siteSettings } = useSiteConfig();

  const supportUrl = buildWhatsAppUrl(
    siteSettings.whatsappNumber,
    `Hello ${siteSettings.siteName}, I have an inquiry regarding matrimonial memberships.`
  );

  return (
    <footer className="mt-20 border-t border-[#E6DFD3] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              {siteSettings.logoUrl ? (
                <img
                  src={siteSettings.logoUrl}
                  alt={siteSettings.siteName}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 object-contain"
                />
              ) : null}
              <span className="font-editorial text-xl font-semibold text-[#6B1D2F]">
                {siteSettings.siteName}
              </span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#5E554E]">
              {t.footerTagline}
            </p>
          </div>

          <div className="md:col-span-4">
            <div className="grid grid-cols-2 gap-3 text-sm text-[#5E554E]">
              <div className="flex flex-col space-y-2.5">
                <Link to="/" className="w-fit hover:text-[#6B1D2F]">
                  {t.navHome}
                </Link>
                <Link to="/proposals" className="w-fit hover:text-[#6B1D2F]">
                  {t.navProposals}
                </Link>
                <Link to="/packages" className="w-fit hover:text-[#6B1D2F]">
                  {t.navPackages}
                </Link>
                <Link to="/create-profile" className="w-fit hover:text-[#6B1D2F]">
                  {t.navCreateProfile}
                </Link>
              </div>
              <div className="flex flex-col space-y-2.5">
                <Link to="/privacy" className="w-fit hover:text-[#6B1D2F]">
                  {t.privacyPolicyLink}
                </Link>
                <Link to="/terms" className="w-fit hover:text-[#6B1D2F]">
                  {t.termsLink}
                </Link>
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="flex flex-wrap gap-2">
              <a
                href={supportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border border-[#E6DFD3] bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium text-[#1F1A17] transition-colors hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
              >
                <MessageCircle className="h-4 w-4 text-[#6B1D2F]" />
                <span>WhatsApp Support</span>
              </a>
              <PWAInstallButton />
            </div>
            <p className="mt-3 text-xs text-[#8A7F76]">{t.footerPrivacyNote}</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#E6DFD3] pt-6 text-xs text-[#8A7F76] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {siteSettings.siteName}. {t.footerRights}
          </p>
          <p>English · සිංහල · தமிழ்</p>
        </div>
      </div>
    </footer>
  );
};
