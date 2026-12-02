import { DEFAULT_SHOWCASE_LOCALE, LOCAL_URL_BASE, SHOWCASE_LOCALES } from './i18n.constants';
import type { Locale } from './i18n.types';
import { isLocale } from './i18n.utils';

function toUrl(url: URL | string): URL {
  return typeof url === 'string' ? new URL(url, LOCAL_URL_BASE) : url;
}

// Only non-default locales carry a prefix, so a leading `/en` is a plain segment.
export function localeFromUrl(url: URL | string): Locale {
  const [segment] = toUrl(url).pathname.split('/').filter(Boolean);

  if (segment && segment !== DEFAULT_SHOWCASE_LOCALE && isLocale(segment)) {
    return segment;
  }
  return DEFAULT_SHOWCASE_LOCALE;
}

function delocalizePath(pathname: string): `/${string}` {
  const locale = localeFromUrl(pathname);
  if (locale === DEFAULT_SHOWCASE_LOCALE) {
    return pathname as `/${string}`;
  }
  return (pathname.slice(`/${locale}`.length) || '/') as `/${string}`;
}

export function localizedHref(path: `/${string}`, { locale }: { locale: Locale }): string {
  return locale === DEFAULT_SHOWCASE_LOCALE ? path : `/${locale}${path}`;
}

export function alternateHrefs(url: URL | string): Record<Locale, string> {
  const { pathname, search, hash } = toUrl(url);
  const canonical = delocalizePath(pathname);

  return Object.fromEntries(
    SHOWCASE_LOCALES.map((locale) => [
      locale,
      `${localizedHref(canonical, { locale })}${search}${hash}`,
    ]),
  ) as Record<Locale, string>;
}
