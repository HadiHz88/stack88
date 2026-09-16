import { defaultLocale, isLocale, locales, type Locale } from './config';

function toUrl(url: URL | string): URL {
  return typeof url === 'string' ? new URL(url, 'https://local.invalid') : url;
}

// Only non-default locales carry a prefix, so a leading `/en` is a plain segment.
export function localeFromUrl(url: URL | string): Locale {
  const [segment] = toUrl(url).pathname.split('/').filter(Boolean);

  if (segment && segment !== defaultLocale && isLocale(segment)) return segment;
  return defaultLocale;
}

function delocalizePath(pathname: string): `/${string}` {
  const locale = localeFromUrl(pathname);
  if (locale === defaultLocale) return pathname as `/${string}`;
  return (pathname.slice(`/${locale}`.length) || '/') as `/${string}`;
}

export function localizedHref(path: `/${string}`, { locale }: { locale: Locale }): string {
  return locale === defaultLocale ? path : `/${locale}${path}`;
}

export function alternateHrefs(url: URL | string): Record<Locale, string> {
  const { pathname, search, hash } = toUrl(url);
  const canonical = delocalizePath(pathname);

  return Object.fromEntries(
    locales.map((locale) => [locale, `${localizedHref(canonical, { locale })}${search}${hash}`]),
  ) as Record<Locale, string>;
}
