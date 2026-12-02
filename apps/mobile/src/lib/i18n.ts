import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { DEFAULT_LOCALE, matchLocale, SUPPORTED_LOCALES, type Locale } from '@monostack-kit/i18n';
import enAuth from '@monostack-kit/i18n/locales/en/auth.json';
import enCommon from '@monostack-kit/i18n/locales/en/common.json';
import frAuth from '@monostack-kit/i18n/locales/fr/auth.json';
import frCommon from '@monostack-kit/i18n/locales/fr/common.json';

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

void i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LOCALE,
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

export function getLocale(): Locale {
  return matchLocale(i18n.resolvedLanguage ?? i18n.language) ?? DEFAULT_LOCALE;
}

export async function setLocale(next: Locale): Promise<void> {
  if (next === getLocale()) return;
  await i18n.changeLanguage(next);
}

export { i18n };
