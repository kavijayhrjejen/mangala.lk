import React from 'react';
import { Lock } from 'lucide-react';
import { Gender } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

export const BRIDE_PROTECTED_AVATAR = '/assets/aistudio/image_91bab843.png';

interface ProtectedPhotoAvatarProps {
  gender: Gender;
  mode: 'protected' | 'no_photo';
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Gender-specific avatar displayed when a user has enabled "Blur / Hide My Photo"
 * or has not uploaded a photo yet.
 */
export const ProtectedPhotoAvatar: React.FC<ProtectedPhotoAvatarProps> = ({
  gender,
  mode,
  hint,
  size = 'md',
}) => {
  const { t } = useLanguage();
  const isBride = gender === 'female';
  const isProtected = mode === 'protected';

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden select-none ${
        isBride
          ? 'bg-[#FBF6F6]'
          : 'bg-gradient-to-b from-[#F5F6F7] via-[#E8EDF2] to-[#D9E1E9]'
      }`}
    >
      {isBride ? (
        <img
          src={BRIDE_PROTECTED_AVATAR}
          alt={t.roleBride}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        /* Temporary Groom avatar until user uploads the Groom image */
        <div
          className={`relative flex h-full w-full items-end justify-center ${
            isProtected ? 'blur-[1.5px]' : ''
          }`}
        >
          <svg
            viewBox="0 0 240 300"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="h-[84%] w-[84%] object-contain"
          >
            <circle cx="120" cy="110" r="56" fill="#2B3A4A" fillOpacity="0.06" />
            <path
              d="M84 105C83 82 99 66 120 66C141 66 157 82 156 105C153 91 142 82 120 82C98 82 87 91 84 105Z"
              fill="#2B3A4A"
              fillOpacity="0.48"
            />
            <path
              d="M120 72C99 72 85 88 85 112C85 137 100 156 120 156C140 156 155 137 155 112C155 88 141 72 120 72Z"
              fill="#3B4D60"
              fillOpacity="0.54"
            />
            <path
              d="M104 148H136V178C136 184 129 189 120 189C111 189 104 184 104 178V148Z"
              fill="#3B4D60"
              fillOpacity="0.44"
            />
            <path
              d="M28 300C32 238 58 198 102 184L120 202L138 184C182 198 208 238 212 300H28Z"
              fill="#2B3A4A"
              fillOpacity="0.46"
            />
            <path
              d="M102 184L120 226L138 184L120 202L102 184Z"
              fill="#FAF7F2"
              fillOpacity="0.55"
            />
            <path
              d="M120 202L115 224L120 232L125 224L120 202Z"
              fill="#B89352"
              fillOpacity="0.38"
            />
          </svg>
        </div>
      )}

      {/* Sleek Corner Lock + "Photo Protected" Label */}
      {size === 'sm' ? (
        isProtected && (
          <div className="absolute bottom-1 left-1 flex h-6 w-6 items-center justify-center border border-white/60 bg-[#1F1A17]/65 text-white backdrop-blur-sm">
            <Lock className="h-3 w-3" />
          </div>
        )
      ) : (
        <div className="absolute bottom-3 left-3 right-3 flex flex-col items-start gap-1">
          <div
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium tracking-wide backdrop-blur-md ${
              isBride
                ? 'border-[#6B1D2F]/20 bg-white/85 text-[#6B1D2F]'
                : 'border-[#2B3A4A]/20 bg-white/85 text-[#2B3A4A]'
            }`}
          >
            <Lock className="h-3 w-3 shrink-0" />
            <span>{isProtected ? t.photoProtectedLabel : t.noPhotoLabel}</span>
          </div>

          {size === 'lg' && hint && isProtected && (
            <p className="border border-[#E6DFD3]/80 bg-white/90 px-2.5 py-1 text-[11px] text-[#5E554E] backdrop-blur-md">
              {hint}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
