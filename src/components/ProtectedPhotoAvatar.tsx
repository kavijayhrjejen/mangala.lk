import React from 'react';
import { Gender } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

export const BRIDE_PROTECTED_AVATAR = '/assets/avatar-bride.webp';
export const GROOM_PROTECTED_AVATAR = '/assets/avatar-groom.webp';

interface ProtectedPhotoAvatarProps {
  gender: Gender;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Gender-specific portrait avatars displayed ONLY when a user has NOT uploaded
 * a photo (or if an image fails to load). Rendered crisply with NO blur and NO broken icon.
 */
export const ProtectedPhotoAvatar: React.FC<ProtectedPhotoAvatarProps> = ({
  gender,
  size = 'md',
}) => {
  const { t } = useLanguage();
  const isBride = gender === 'female';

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

      {size !== 'sm' && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-start">
          <span
            className={`inline-flex items-center border px-2.5 py-1 text-[11px] font-medium tracking-wide backdrop-blur-md ${
              isBride
                ? 'border-[#6B1D2F]/15 bg-white/85 text-[#6B1D2F]'
                : 'border-[#2B3A4A]/15 bg-white/85 text-[#2B3A4A]'
            }`}
          >
            {t.noPhotoLabel}
          </span>
        </div>
      )}
    </div>
  );
};
