import React, { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { Gender } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { ProtectedPhotoAvatar } from './ProtectedPhotoAvatar';

interface ProfileImageProps {
  src?: string;
  alt: string;
  gender: Gender;
  isProtected: boolean;
  priority?: boolean;
  aspectClass?: string;
  hint?: string;
  size?: 'sm' | 'md' | 'lg';
  hoverZoom?: boolean;
  className?: string;
}

/**
 * Reusable profile portrait image component:
 * 1. Uploaded photo + NOT blurred -> renders crisp clear uploaded photo with shimmer skeleton + fade-in
 * 2. Uploaded photo + isProtected (blurred) -> renders the ACTUAL uploaded photo with moderate ~40% blur
 *    (`blur-[10px]`), light frosted translucent overlay, and a subtle "Photo Protected" lock badge
 * 3. No uploaded photo (`!src`) or image load error -> renders clean gender-specific Bride/Groom avatar
 *    with NO blur and NO broken image icon
 */
export const ProfileImage: React.FC<ProfileImageProps> = ({
  src,
  alt,
  gender,
  isProtected,
  priority = false,
  aspectClass = 'aspect-[3/4]',
  hint,
  size = 'md',
  hoverZoom = false,
  className = '',
}) => {
  const { t } = useLanguage();
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const hasUploadedPhoto = Boolean(src && src.trim() && !failed);
  const isBride = gender === 'female';

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#F2ECE2] ${aspectClass} ${className}`}
    >
      {!hasUploadedPhoto ? (
        <ProtectedPhotoAvatar gender={gender} size={size} />
      ) : (
        <>
          {/* Warm Ivory Shimmer Skeleton while downloading */}
          {!loaded && (
            <div
              aria-hidden="true"
              className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#FAF7F2] via-[#EFE8DC] to-[#E6DFD3]"
            />
          )}

          <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            referrerPolicy="no-referrer"
            draggable={!isProtected}
            onLoad={() => setLoaded(true)}
            onError={() => {
              setFailed(true);
              setLoaded(true);
            }}
            className={`h-full w-full object-cover object-top transition-all duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${
              isProtected
                ? 'pointer-events-none select-none scale-[1.06] blur-[10px]'
                : hoverZoom
                  ? 'group-hover:scale-[1.02]'
                  : ''
            }`}
          />

          {/* Moderate ~40% Blur Frosted Overlay & Subtle "Photo Protected" Lock Badge */}
          {isProtected && (
            <div className="pointer-events-none absolute inset-0 bg-[#FAF7F2]/25">
              {size === 'sm' ? (
                <div className="absolute bottom-1 left-1 flex h-6 w-6 items-center justify-center border border-white/60 bg-[#1F1A17]/65 text-white backdrop-blur-sm">
                  <Lock className="h-3 w-3" />
                </div>
              ) : (
                <div className="absolute bottom-3 left-3 right-3 flex flex-col items-start gap-1">
                  <div
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-medium tracking-wide backdrop-blur-md ${
                      isBride
                        ? 'border-[#6B1D2F]/25 bg-white/85 text-[#6B1D2F]'
                        : 'border-[#2B3A4A]/25 bg-white/85 text-[#2B3A4A]'
                    }`}
                  >
                    <Lock className="h-3 w-3 shrink-0" />
                    <span>{t.photoProtectedLabel}</span>
                  </div>

                  {size === 'lg' && hint && (
                    <p className="border border-[#E6DFD3]/80 bg-white/90 px-2.5 py-1 text-[11px] text-[#5E554E] backdrop-blur-md">
                      {hint}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
