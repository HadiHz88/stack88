import type { Locale } from '@stack88/i18n';
import arAuth from '@stack88/i18n/locales/ar/auth.json';
import arCommon from '@stack88/i18n/locales/ar/common.json';
import arPosts from '@stack88/i18n/locales/ar/posts.json';
import arUsers from '@stack88/i18n/locales/ar/users.json';
import enAuth from '@stack88/i18n/locales/en/auth.json';
import enCommon from '@stack88/i18n/locales/en/common.json';
import enPosts from '@stack88/i18n/locales/en/posts.json';
import enUsers from '@stack88/i18n/locales/en/users.json';
import frAuth from '@stack88/i18n/locales/fr/auth.json';
import frCommon from '@stack88/i18n/locales/fr/common.json';
import frPosts from '@stack88/i18n/locales/fr/posts.json';
import frUsers from '@stack88/i18n/locales/fr/users.json';

export const LOCALE_STORAGE_KEY = 'stack88:locale';
export const I18N_DEFAULT_NS = 'common' as const;
export const I18N_NAMESPACES = ['common', 'auth', 'users', 'posts'] as const;
export const I18N_INTERPOLATION_PREFIX = '{';
export const I18N_INTERPOLATION_SUFFIX = '}';

export const I18N_RESOURCES = {
  en: { common: enCommon, auth: enAuth, users: enUsers, posts: enPosts },
  fr: { common: frCommon, auth: frAuth, users: frUsers, posts: frPosts },
  ar: { common: arCommon, auth: arAuth, users: arUsers, posts: arPosts },
} as const satisfies Record<Locale, Record<(typeof I18N_NAMESPACES)[number], object>>;
