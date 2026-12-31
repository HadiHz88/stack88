import type { Locale } from '@project-manager/i18n';
import arAuth from '@project-manager/i18n/locales/ar/auth.json';
import arCommon from '@project-manager/i18n/locales/ar/common.json';
import arUsers from '@project-manager/i18n/locales/ar/users.json';
import enAuth from '@project-manager/i18n/locales/en/auth.json';
import enCommon from '@project-manager/i18n/locales/en/common.json';
import enUsers from '@project-manager/i18n/locales/en/users.json';
import frAuth from '@project-manager/i18n/locales/fr/auth.json';
import frCommon from '@project-manager/i18n/locales/fr/common.json';
import frUsers from '@project-manager/i18n/locales/fr/users.json';

export const LOCALE_STORAGE_KEY = 'project-manager:locale';
export const I18N_DEFAULT_NS = 'common' as const;
export const I18N_NAMESPACES = ['common', 'auth', 'users'] as const;
export const I18N_INTERPOLATION_PREFIX = '{';
export const I18N_INTERPOLATION_SUFFIX = '}';

export const I18N_RESOURCES = {
  en: { common: enCommon, auth: enAuth, users: enUsers },
  fr: { common: frCommon, auth: frAuth, users: frUsers },
  ar: { common: arCommon, auth: arAuth, users: arUsers },
} as const satisfies Record<Locale, Record<(typeof I18N_NAMESPACES)[number], object>>;
