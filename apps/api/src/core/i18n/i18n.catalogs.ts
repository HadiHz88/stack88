import {
  AcceptLanguageLocaleResolver,
  InMemoryI18nLoader,
  type I18nModuleOptions,
} from '@nestjs/i18n';

import enCommon from '@monostack-kit/i18n/locales/en/common.json' with { type: 'json' };
import enEmails from '@monostack-kit/i18n/locales/en/emails.json' with { type: 'json' };
import frCommon from '@monostack-kit/i18n/locales/fr/common.json' with { type: 'json' };
import frEmails from '@monostack-kit/i18n/locales/fr/emails.json' with { type: 'json' };

const SUPPORTED_LOCALES = ['en', 'fr'] as const;
const DEFAULT_LOCALE = 'en';

type AppLocale = (typeof SUPPORTED_LOCALES)[number];

type AppTranslations = {
  common: typeof enCommon;
  emails: typeof enEmails;
};

declare module '@nestjs/i18n' {
  interface I18nTypes {
    translations: AppTranslations;
  }
}

const APP_CATALOGS = {
  en: { common: enCommon, emails: enEmails },
  fr: { common: frCommon, emails: frEmails },
} satisfies Record<AppLocale, AppTranslations>;

export function createI18nOptions(isProduction: boolean): I18nModuleOptions {
  return {
    loader: new InMemoryI18nLoader(APP_CATALOGS),
    defaultLocale: DEFAULT_LOCALE,
    supportedLocales: [...SUPPORTED_LOCALES],
    missingKey: isProduction ? 'fallback' : 'throw',
    resolvers: [new AcceptLanguageLocaleResolver()],
  };
}
