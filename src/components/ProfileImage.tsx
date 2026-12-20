import React, { useEffect, useRef, useState } from 'react';
import { Gender } from '../types';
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
 * Reusable profile portrait image component with:
 * - Warm Ivory shimmer skeleton while downloading
 * - Smooth fade-in (opacity-0 -> opacity-100) on load with zero layout shift
 * - Lazy loading for directory cards and eager loading for detail main portraits
 * - Seamless fallback to gender-specific Bride/Groom avatar if protected, missing, or failed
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
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Reset image load state whenever src changes
  useEffect(() => {
    setFailed(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const showProtectedOrFallback = isProtected || !src || failed;

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#F2ECE2] ${aspectClass} ${className}`}
    >
      {showProtectedOrFallback ? (
        <ProtectedPhotoAvatar
          gender={gender}
          mode={isProtected ? 'protected' : 'no_photo'}
          hint={hint}
          size={size}
        />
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
            onLoad={() => setLoaded(true)}
            onError={() => {
              setFailed(true);
              setLoaded(true);
            }}
            className={`h-full w-full object-cover object-top transition-all duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${hoverZoom ? 'group-hover:scale-[1.02]' : ''}`}
          />
        </>
      )}
    </div>
  );
};
