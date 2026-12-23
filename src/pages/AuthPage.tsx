import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, MessageCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useSiteConfig } from '../contexts/SiteConfigContext';
import { useAuth } from '../contexts/AuthContext';
import { buildWhatsAppUrl } from '../lib/firebase';
import { MARITAL_STATUS_OPTIONS } from '../data/constants';
import { getMaritalStatusLabel } from '../lib/maritalStatus';
import { Gender, MaritalStatus } from '../types';

export const AuthPage: React.FC = () => {
  const { t } = useLanguage();
  const { siteSettings } = useSiteConfig();
  const { signInWithGoogle, signInWithPhonePin, registerWithPhonePin } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get('next') || '/create-profile';

  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [maritalStatus, setMaritalStatus] = useState<MaritalStatus | ''>('');
  const [hasChildren, setHasChildren] = useState<boolean>(false);
  const [childrenCount, setChildrenCount] = useState('');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      navigate(nextPath);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message.replace('Firebase: ', '')
          : 'Google sign-in could not be completed.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'signin') {
        await signInWithPhonePin(phone, pin);
      } else {
        if (!gender) {
          setError(t.selectGenderError);
          setLoading(false);
          return;
        }
        if (!maritalStatus) {
          setError(t.selectMaritalStatusError);
          setLoading(false);
          return;
        }
        await registerWithPhonePin(name, phone, pin, gender, {
          maritalStatus,
          hasChildren: maritalStatus === 'never_married' ? false : hasChildren,
          childrenCount:
            maritalStatus !== 'never_married' && hasChildren ? childrenCount.trim() : '',
        });
      }
      navigate(nextPath);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      if (msg.includes('auth/invalid-credential') || msg.includes('auth/user-not-found')) {
        setError('Mobile number or PIN is incorrect. Please check or create a new account.');
      } else if (msg.includes('auth/email-already-in-use')) {
        setError('This mobile number is already registered. Please switch to Sign In.');
      } else {
        setError(msg.replace('Firebase: ', ''));
      }
    } finally {
      setLoading(false);
    }
  };

  const forgotPinUrl = buildWhatsAppUrl(
    siteSettings.whatsappNumber,
    `Hello ${siteSettings.siteName}, I forgot my account PIN. My registered mobile number is: ${phone || '[Enter your number]'}. Please assist me with resetting my PIN.`
  );

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <div className="border border-[#E6DFD3] bg-white p-6 sm:p-8">
        <div className="text-center">
          <h1 className="font-editorial text-3xl font-semibold text-[#1F1A17]">
            {t.authTitle}
          </h1>
          <p className="mt-2 text-sm text-[#5E554E]">{t.authSubtitle}</p>
        </div>

        {error && (
          <div className="mt-5 border border-[#6B1D2F]/40 bg-[#6B1D2F]/5 px-4 py-3 text-xs text-[#6B1D2F]">
            {error}
          </div>
        )}

        {/* Primary: One-click Google Auth */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogle}
          className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-3 border border-[#1F1A17]/20 bg-white px-4 py-3 text-sm font-medium text-[#1F1A17] transition-colors hover:border-[#6B1D2F] hover:bg-[#FAF7F2] disabled:opacity-60"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.07.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.99-3.09Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.09c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>{t.continueWithGoogle}</span>
        </button>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E6DFD3]" />
          <span className="text-xs text-[#8A7F76]">{t.orUsePhonePin}</span>
          <div className="h-px flex-1 bg-[#E6DFD3]" />
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 border border-[#E6DFD3] bg-[#FAF7F2] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
            }}
            className={`py-2.5 font-medium transition-colors ${
              mode === 'signin'
                ? 'bg-[#6B1D2F] text-white'
                : 'text-[#5E554E] hover:text-[#1F1A17]'
            }`}
          >
            {t.tabSignIn}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2.5 font-medium transition-colors ${
              mode === 'register'
                ? 'bg-[#6B1D2F] text-white'
                : 'text-[#5E554E] hover:text-[#1F1A17]'
            }`}
          >
            {t.tabRegister}
          </button>
        </div>

        {/* Phone + 4-6 Digit PIN Form */}
        <form onSubmit={handlePhoneSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[#1F1A17]">
                  {t.fieldGenderPrompt} *
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setGender('female')}
                    className={`min-h-[44px] border px-3 py-2 font-medium transition-colors ${
                      gender === 'female'
                        ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                        : 'border-[#E6DFD3] bg-[#FAF7F2]/60 text-[#1F1A17] hover:border-[#6B1D2F]'
                    }`}
                  >
                    {t.roleBrideOption}
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('male')}
                    className={`min-h-[44px] border px-3 py-2 font-medium transition-colors ${
                      gender === 'male'
                        ? 'border-[#2B3A4A] bg-[#2B3A4A] text-white'
                        : 'border-[#E6DFD3] bg-[#FAF7F2]/60 text-[#1F1A17] hover:border-[#2B3A4A]'
                    }`}
                  >
                    {t.roleGroomOption}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F1A17]">
                  {t.fieldMaritalStatus} *
                </label>
                <select
                  required
                  value={maritalStatus}
                  onChange={(e) => {
                    const next = e.target.value as MaritalStatus | '';
                    setMaritalStatus(next);
                    if (next === 'never_married' || next === '') {
                      setHasChildren(false);
                      setChildrenCount('');
                    }
                  }}
                  className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                >
                  <option value="">{t.selectMaritalStatusPlaceholder}</option>
                  {MARITAL_STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {getMaritalStatusLabel(status, t)}
                    </option>
                  ))}
                </select>
              </div>

              {maritalStatus && maritalStatus !== 'never_married' && (
                <div className="space-y-3 border border-[#E6DFD3] bg-[#FAF7F2]/60 p-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#1F1A17]">
                      {t.fieldHasChildren}
                    </label>
                    <div className="mt-1.5 grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setHasChildren(false);
                          setChildrenCount('');
                        }}
                        className={`min-h-[40px] border px-3 py-1.5 font-medium transition-colors ${
                          !hasChildren
                            ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                            : 'border-[#E6DFD3] bg-white text-[#1F1A17] hover:border-[#6B1D2F]'
                        }`}
                      >
                        {t.noOption}
                      </button>
                      <button
                        type="button"
                        onClick={() => setHasChildren(true)}
                        className={`min-h-[40px] border px-3 py-1.5 font-medium transition-colors ${
                          hasChildren
                            ? 'border-[#6B1D2F] bg-[#6B1D2F] text-white'
                            : 'border-[#E6DFD3] bg-white text-[#1F1A17] hover:border-[#6B1D2F]'
                        }`}
                      >
                        {t.yesOption}
                      </button>
                    </div>
                  </div>

                  {hasChildren && (
                    <div>
                      <label className="block text-xs font-medium text-[#1F1A17]">
                        {t.fieldChildrenCount}
                      </label>
                      <input
                        type="text"
                        value={childrenCount}
                        onChange={(e) => setChildrenCount(e.target.value)}
                        placeholder={t.childrenCountPlaceholder}
                        className="mt-1.5 h-10 w-full border border-[#E6DFD3] bg-white px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#1F1A17]">
                  {t.nameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.phoneLabel}
            </label>
            <input
              type="tel"
              inputMode="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t.phonePlaceholder}
              className="mt-1.5 h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 px-3 text-sm tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#1F1A17]">
              {t.pinLabel}
            </label>
            <div className="relative mt-1.5">
              <input
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]{4,6}"
                minLength={4}
                maxLength={6}
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder={t.pinPlaceholder}
                className="h-11 w-full border border-[#E6DFD3] bg-[#FAF7F2]/40 pl-3 pr-10 text-sm tracking-widest tabular-nums text-[#1F1A17] focus:border-[#6B1D2F] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                aria-label="Toggle PIN visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#8A7F76] hover:text-[#1F1A17]"
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1 text-[11px] text-[#8A7F76]">{t.pinHelper}</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-[46px] w-full bg-[#6B1D2F] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#541524] disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'signin'
                ? t.signInWithPhoneBtn
                : t.createAccountBtn}
          </button>
        </form>

        {/* Forgot PIN -> Dynamic WhatsApp Business Link */}
        <div className="mt-6 border-t border-[#E6DFD3] pt-5 text-center">
          <a
            href={forgotPinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#6B1D2F] hover:underline"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.forgotPinWhatsApp}</span>
          </a>
        </div>
      </div>
    </div>
  );
};
