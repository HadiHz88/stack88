import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { DEFAULT_LOCALE, matchLocale, SUPPORTED_LOCALES, type Locale } from '@project-manager/i18n';

import {
  I18N_DEFAULT_NS,
  I18N_INTERPOLATION_PREFIX,
  I18N_INTERPOLATION_SUFFIX,
  I18N_NAMESPACES,
  I18N_RESOURCES,
} from './i18n.constants';
import type { WebI18nNamespace } from './i18n.types';
import { detectInitialLocale, persistLocale, syncDocumentLang } from './i18n.utils';

const defaultNamespace: WebI18nNamespace = I18N_DEFAULT_NS;
const initialLocale = detectInitialLocale();

void i18n.use(initReactI18next).init({
  resources: I18N_RESOURCES,
  lng: initialLocale,
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: [...SUPPORTED_LOCALES],
  defaultNS: defaultNamespace,
  ns: [...I18N_NAMESPACES],
  // Match @nestjs/i18n single-brace `{var}` placeholders in @project-manager/i18n.
  interpolation: {
    escapeValue: false,
    prefix: I18N_INTERPOLATION_PREFIX,
    suffix: I18N_INTERPOLATION_SUFFIX,
  },
  initAsync: false,
});

syncDocumentLang(initialLocale);

i18n.on('languageChanged', (lng) => {
  const next = matchLocale(lng) ?? DEFAULT_LOCALE;
  syncDocumentLang(next);
  persistLocale(next);
});

export function getLocale(): Locale {
  return matchLocale(i18n.resolvedLanguage ?? i18n.language) ?? DEFAULT_LOCALE;
}

export function subscribeLocale(listener: () => void): () => void {
  i18n.on('languageChanged', listener);

  return () => {
    i18n.off('languageChanged', listener);
  };
}

export async function setLocale(next: Locale): Promise<void> {
  if (next === getLocale()) {
    return;
  }
  await i18n.changeLanguage(next);
}

export { i18n };
