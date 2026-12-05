import { DEFAULT_SHOWCASE_LOCALE, SHOWCASE_LOCALES } from './i18n.constants';
import type { Locale } from './i18n.types';

function isLocale(value: string): value is Locale {
  return SHOWCASE_LOCALES.some((locale) => locale === value);
}

// For getStaticPaths, which gets the route pattern but no URL, so the integration's `getLocale`
// cannot run there. Only non-default locales carry a prefix.
export function localeFromRoutePattern(routePattern: string): Locale {
  const [segment = ''] = routePattern.split('/').filter(Boolean);
  return isLocale(segment) ? segment : DEFAULT_SHOWCASE_LOCALE;
}
