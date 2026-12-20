import React from 'react';
import { Lock } from 'lucide-react';
import { Gender } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

export const BRIDE_PROTECTED_AVATAR = '/assets/avatar-bride.webp';
export const GROOM_PROTECTED_AVATAR = '/assets/avatar-groom.webp';

interface ProtectedPhotoAvatarProps {
  gender: Gender;
  mode: 'protected' | 'no_photo';
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Gender-specific portrait avatars displayed when a user has enabled "Blur / Hide My Photo"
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
        isBride ? 'bg-[#FBF6F6]' : 'bg-[#F4F7FA]'
      }`}
    >
      <img
        src={isBride ? BRIDE_PROTECTED_AVATAR : GROOM_PROTECTED_AVATAR}
        alt={isBride ? t.roleBride : t.roleGroom}
        decoding="async"
        className="h-full w-full object-cover object-center"
      />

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
