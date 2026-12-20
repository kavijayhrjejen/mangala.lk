import React from 'react';
import { Gender } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface GenderRoleBadgeProps {
  gender: Gender;
  size?: 'sm' | 'md';
}

export const GenderRoleBadge: React.FC<GenderRoleBadgeProps> = ({
  gender,
  size = 'sm',
}) => {
  const { t } = useLanguage();
  const isBride = gender === 'female';

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 border font-medium tracking-wide ${
        size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]'
      } ${
        isBride
          ? 'border-[#D9B8BF] bg-[#F7ECEE] text-[#6B1D2F]'
          : 'border-[#C5CDD6] bg-[#EFF2F5] text-[#2B3A4A]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 ${isBride ? 'bg-[#6B1D2F]' : 'bg-[#B89352]'}`}
      />
      <span>{isBride ? t.roleBride : t.roleGroom}</span>
    </span>
  );
};
