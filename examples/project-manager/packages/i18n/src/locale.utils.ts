import { RTL_LOCALES, SUPPORTED_LOCALES } from './locale.constants.js';
import type { Locale, LocaleDirection } from './locale.types.js';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && SUPPORTED_LOCALES.some((locale) => locale === value);
}

export function matchLocale(tag: string | null | undefined): Locale | undefined {
  if (!tag) {
    return undefined;
  }

  const normalized = tag.trim().toLowerCase().replaceAll('_', '-');

  if (isLocale(normalized)) {
    return normalized;
  }

  const base = normalized.split('-')[0];
  return isLocale(base) ? base : undefined;
}

export function localeDirection(locale: Locale): LocaleDirection {
  return RTL_LOCALES.some((rtl) => rtl === locale) ? 'rtl' : 'ltr';
}
