import { MaritalStatus } from '../types';
import { TranslationDictionary } from '../i18n/translations';

export function getMaritalStatusLabel(
  status: MaritalStatus | undefined,
  t: TranslationDictionary
): string {
  switch (status) {
    case 'never_married':
      return t.maritalNeverMarried;
    case 'divorced':
      return t.maritalDivorced;
    case 'widowed':
      return t.maritalWidowed;
    case 'separated':
      return t.maritalSeparated;
    default:
      return '';
  }
}

export function formatChildrenSummary(
  maritalStatus: MaritalStatus | undefined,
  hasChildren: boolean | undefined,
  childrenCount: string | undefined,
  t: TranslationDictionary
): string {
  if (!maritalStatus || maritalStatus === 'never_married') return '';
  if (hasChildren) {
    const detail = childrenCount?.trim();
    return detail ? `${t.hasChildrenShort} (${detail})` : t.hasChildrenShort;
  }
  if (hasChildren === false) {
    return t.noChildrenShort;
  }
  return '';
}
