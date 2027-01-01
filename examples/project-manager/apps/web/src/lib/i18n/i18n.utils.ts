import {
  DEFAULT_LOCALE,
  isLocale,
  localeDirection,
  matchLocale,
  type Locale,
} from '@project-manager/i18n';

import { LOCALE_STORAGE_KEY } from './i18n.constants';

export function detectInitialLocale(): Locale {
  try {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(stored)) {
        return stored;
      }
    }
  } catch {
    // Ignore storage access errors in restricted browser contexts.
  }

  if (typeof navigator !== 'undefined') {
    const matched = matchLocale(navigator.language);
    if (matched) {
      return matched;
    }
  }

  return DEFAULT_LOCALE;
}

export function syncDocumentLang(locale: Locale): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
    document.documentElement.dir = localeDirection(locale);
  }
}

export function persistLocale(locale: Locale): void {
  try {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    }
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}
