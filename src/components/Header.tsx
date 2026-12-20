import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User as UserIcon, LogOut } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useAuth } from '../contexts/AuthContext';
import { Language } from '../types';

const LANG_OPTIONS: { code: Language; short: string; full: string }[] = [
  { code: 'en', short: 'EN', full: 'English' },
  { code: 'si', short: 'සිං', full: 'සිංහල' },
  { code: 'ta', short: 'தமி', full: 'தமிழ்' },
];

export const Header: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const { siteSettings } = useSiteConfig();
  const { firebaseUser, userRecord, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await signOut();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DFD3] bg-[#FAF7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Dynamic Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
        >
          {siteSettings.logoUrl ? (
            <img
              src={siteSettings.logoUrl}
              alt={siteSettings.siteName}
              referrerPolicy="no-referrer"
              className="h-8 w-8 object-contain"
            />
          ) : null}
          <span className="font-editorial text-xl font-semibold tracking-tight text-[#6B1D2F]">
            {siteSettings.siteName}
          </span>
        </Link>

        {/* Zone 2: Clean single-line text navigation (NO Admin/Manager link) */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 text-sm font-medium text-[#5E554E] md:flex"
        >
          <Link
            to="/"
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-[#6B1D2F] ${
              isActive('/') ? 'border-b border-[#6B1D2F] text-[#1F1A17]' : ''
            }`}
          >
            {t.navHome}
          </Link>
          <Link
            to="/proposals"
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-[#6B1D2F] ${
              isActive('/proposals') ? 'border-b border-[#6B1D2F] text-[#1F1A17]' : ''
            }`}
          >
            {t.navProposals}
          </Link>
          <Link
            to="/packages"
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-[#6B1D2F] ${
              isActive('/packages') ? 'border-b border-[#6B1D2F] text-[#1F1A17]' : ''
            }`}
          >
            {t.navPackages}
          </Link>
          <Link
            to="/create-profile"
            className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-[#6B1D2F] ${
              isActive('/create-profile') ? 'border-b border-[#6B1D2F] text-[#1F1A17]' : ''
            }`}
          >
            {t.navCreateProfile}
          </Link>
        </nav>

        {/* Zone 3: Visible Trilingual Switcher (Top Header ONLY) + Primary Action */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center border border-[#E6DFD3] bg-white p-0.5 text-xs"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLang(opt.code)}
                className={`whitespace-nowrap shrink-0 px-2 py-1.5 font-medium transition-colors sm:px-2.5 ${
                  lang === opt.code
                    ? 'bg-[#6B1D2F] text-white'
                    : 'text-[#5E554E] hover:text-[#1F1A17]'
                }`}
              >
                <span className="sm:hidden">{opt.short}</span>
                <span className="hidden sm:inline">{opt.full}</span>
              </button>
            ))}
          </div>

          {firebaseUser ? (
            <Link
              to="/account"
              className="hidden items-center gap-2 whitespace-nowrap shrink-0 border border-[#6B1D2F] bg-[#6B1D2F] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#541524] md:inline-flex"
            >
              <UserIcon className="h-3.5 w-3.5" />
              <span className="font-mono tabular-nums">
                {userRecord?.profileCode || t.navMyProfile}
              </span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="hidden whitespace-nowrap shrink-0 bg-[#6B1D2F] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#541524] md:inline-flex"
            >
              {t.navSignIn}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="inline-flex h-10 w-10 items-center justify-center border border-[#E6DFD3] bg-white text-[#1F1A17] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E6DFD3] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-1 text-sm font-medium text-[#1F1A17]">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-2.5 hover:bg-[#FAF7F2]"
            >
              {t.navHome}
            </Link>
            <Link
              to="/proposals"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-2.5 hover:bg-[#FAF7F2]"
            >
              {t.navProposals}
            </Link>
            <Link
              to="/packages"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-2.5 hover:bg-[#FAF7F2]"
            >
              {t.navPackages}
            </Link>
            <Link
              to="/create-profile"
              onClick={() => setMobileMenuOpen(false)}
              className="px-2 py-2.5 hover:bg-[#FAF7F2]"
            >
              {t.navCreateProfile}
            </Link>
            <div className="my-2 border-t border-[#E6DFD3]" />
            {firebaseUser ? (
              <>
                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-2 py-2.5 text-[#6B1D2F]"
                >
                  <UserIcon className="h-4 w-4" />
                  <span className="font-mono">
                    {userRecord?.profileCode || t.navMyProfile}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex items-center gap-2 px-2 py-2.5 text-left text-[#5E554E]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t.navSignOut}</span>
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileMenuOpen(false)}
                className="mt-1 block bg-[#6B1D2F] px-4 py-3 text-center text-sm font-medium text-white"
              >
                {t.navSignIn}
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
