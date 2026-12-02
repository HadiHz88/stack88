import { SHOWCASE_LOCALES } from './i18n.constants';
import type { Locale } from './i18n.types';

export function isLocale(value: string): value is Locale {
  return SHOWCASE_LOCALES.some((locale) => locale === value);
}
