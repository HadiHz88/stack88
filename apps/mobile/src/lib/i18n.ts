import { useSyncExternalStore } from 'react';

import {
  createTranslator,
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
  type MessageArgs,
  type TranslationKey,
} from '@monostack-kit/i18n';
import enAuth from '@monostack-kit/i18n/locales/en/auth.json';
import enCommon from '@monostack-kit/i18n/locales/en/common.json';
import frAuth from '@monostack-kit/i18n/locales/fr/auth.json';
import frCommon from '@monostack-kit/i18n/locales/fr/common.json';

const MOBILE_CATALOGS = {
  en: { common: enCommon, auth: enAuth },
  fr: { common: frCommon, auth: frAuth },
} as const;

export type MobileTranslations = (typeof MOBILE_CATALOGS)['en'];
export type MobileTranslationKey = TranslationKey<MobileTranslations>;

const translate = createTranslator<MobileTranslations>(MOBILE_CATALOGS);
const listeners = new Set<() => void>();

let currentLocale: Locale = DEFAULT_LOCALE;

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(next: Locale): void {
  if (next === currentLocale) return;

  currentLocale = next;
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
  key: MobileTranslationKey,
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
    t: (key: MobileTranslationKey, args?: MessageArgs) => translate(locale, key, args),
  };
}
