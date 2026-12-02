import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import {
  DEFAULT_LOCALE,
  isLocale,
  matchLocale,
  SUPPORTED_LOCALES,
  type Locale,
} from '@monostack-kit/i18n';
import enAuth from '@monostack-kit/i18n/locales/en/auth.json';
import enCommon from '@monostack-kit/i18n/locales/en/common.json';
import frAuth from '@monostack-kit/i18n/locales/fr/auth.json';
import frCommon from '@monostack-kit/i18n/locales/fr/common.json';

const STORAGE_KEY = 'monostack-kit:locale';

const resources = {
  en: { common: enCommon, auth: enAuth },
  fr: { common: frCommon, auth: frAuth },
} as const;

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: (typeof resources)['en'];
  }
}

function detectInitialLocale(): Locale {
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

const initialLocale = detectInitialLocale();

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLocale,
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: [...SUPPORTED_LOCALES],
  defaultNS: 'common',
  ns: ['common', 'auth'],
  // Match @nestjs/i18n single-brace `{var}` placeholders in @monostack-kit/i18n.
  interpolation: {
    escapeValue: false,
    prefix: '{',
    suffix: '}',
  },
  initAsync: false,
});

function syncDocumentLang(locale: Locale): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
}

syncDocumentLang(initialLocale);

i18n.on('languageChanged', (lng) => {
  const next = matchLocale(lng) ?? DEFAULT_LOCALE;
  syncDocumentLang(next);

  try {
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, next);
    }
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
});

export function getLocale(): Locale {
  return matchLocale(i18n.resolvedLanguage ?? i18n.language) ?? DEFAULT_LOCALE;
}

export async function setLocale(next: Locale): Promise<void> {
  if (next === getLocale()) return;
  await i18n.changeLanguage(next);
}

export { i18n };
