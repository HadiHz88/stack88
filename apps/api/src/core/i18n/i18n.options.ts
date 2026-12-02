import {
  AcceptLanguageLocaleResolver,
  InMemoryI18nLoader,
  type I18nModuleOptions,
} from '@nestjs/i18n';

import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '@monostack-kit/i18n';

import { APP_CATALOGS } from './i18n.constants.js';

export function createI18nOptions(isProduction: boolean): I18nModuleOptions {
  return {
    loader: new InMemoryI18nLoader(APP_CATALOGS),
    defaultLocale: DEFAULT_LOCALE,
    supportedLocales: [...SUPPORTED_LOCALES],
    missingKey: isProduction ? 'fallback' : 'throw',
    resolvers: [new AcceptLanguageLocaleResolver()],
  };
}
