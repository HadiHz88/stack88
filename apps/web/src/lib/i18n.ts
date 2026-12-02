import { useSyncExternalStore } from 'react';

import {
  createTranslator,
  DEFAULT_LOCALE,
  isLocale,
  matchLocale,
  SUPPORTED_LOCALES,
  type Locale,
  type MessageArgs,
  type TranslationKey,
} from '@monostack-kit/i18n';
import enAuth from '@monostack-kit/i18n/locales/en/auth.json';
import enCommon from '@monostack-kit/i18n/locales/en/common.json';
import frAuth from '@monostack-kit/i18n/locales/fr/auth.json';
import frCommon from '@monostack-kit/i18n/locales/fr/common.json';

const STORAGE_KEY = 'monostack-kit:locale';

const WEB_CATALOGS = {
  en: { common: enCommon, auth: enAuth },
  fr: { common: frCommon, auth: frAuth },
} as const;

export type WebTranslations = (typeof WEB_CATALOGS)['en'];
export type WebTranslationKey = TranslationKey<WebTranslations>;

const translate = createTranslator<WebTranslations>(WEB_CATALOGS);
const listeners = new Set<() => void>();

function readInitialLocale(): Locale {
  try {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (isLocale(stored)) return stored;
    }
  } catch {
    // Ignore storage access errors in restricted browser contexts.
  }

  if (typeof navigator !== 'undefined') {
    const matched = matchLocale(navigator.language);
    if (matched) return matched;
  }

  return DEFAULT_LOCALE;
}

let currentLocale: Locale = readInitialLocale();

function syncDocumentLang(locale: Locale): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
}

syncDocumentLang(currentLocale);

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(next: Locale): void {
  if (next === currentLocale) return;

  currentLocale = next;
  syncDocumentLang(next);

  try {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, next);
    }
  } catch {
    // Ignore storage quota / privacy mode errors.
  }

  for (const listener of listeners) {
    listener();
  }
}

function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function t(
  key: WebTranslationKey,
  args?: MessageArgs,
  locale: Locale = currentLocale,
): string {
  return translate(locale, key, args);
}

export function useI18n() {
  const locale = useSyncExternalStore(subscribeLocale, getLocale, () => DEFAULT_LOCALE);

  return {
    locale,
    locales: SUPPORTED_LOCALES,
    setLocale,
    t: (key: WebTranslationKey, args?: MessageArgs) => translate(locale, key, args),
  };
}
