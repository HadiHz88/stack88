import { describe, expect, it } from 'vitest';

import { DEFAULT_SHOWCASE_LOCALE, SHOWCASE_LOCALES } from '$/i18n/i18n.constants';
import { localeFromRoutePattern } from '$/i18n/i18n.utils';

describe('localeFromRoutePattern', () => {
  it('reads every other locale from the prefix of an injected route', () => {
    for (const locale of SHOWCASE_LOCALES.filter((code) => code !== DEFAULT_SHOWCASE_LOCALE)) {
      expect(localeFromRoutePattern(`/${locale}`)).toBe(locale);
      expect(localeFromRoutePattern(`/${locale}/articles/[slug]`)).toBe(locale);
    }
  });

  it('gives the default locale to the unprefixed page routes', () => {
    expect(localeFromRoutePattern('/posts/[slug]')).toBe('en');
    expect(localeFromRoutePattern('/')).toBe('en');
  });

  it('does not mistake a segment that merely starts with a locale code', () => {
    expect(localeFromRoutePattern('/french-press')).toBe('en');
  });
});
