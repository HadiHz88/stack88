import type { Locale } from '@stack88/i18n';
import arAuth from '@stack88/i18n/locales/ar/auth.json';
import arCommon from '@stack88/i18n/locales/ar/common.json';
import enAuth from '@stack88/i18n/locales/en/auth.json';
import enCommon from '@stack88/i18n/locales/en/common.json';
import frAuth from '@stack88/i18n/locales/fr/auth.json';
import frCommon from '@stack88/i18n/locales/fr/common.json';

export const I18N_DEFAULT_NS = 'common' as const;
export const I18N_NAMESPACES = ['common', 'auth'] as const;
export const I18N_INTERPOLATION_PREFIX = '{';
export const I18N_INTERPOLATION_SUFFIX = '}';

export const I18N_RESOURCES = {
  en: { common: enCommon, auth: enAuth },
  fr: { common: frCommon, auth: frAuth },
  ar: { common: arCommon, auth: arAuth },
} as const satisfies Record<Locale, Record<(typeof I18N_NAMESPACES)[number], object>>;
