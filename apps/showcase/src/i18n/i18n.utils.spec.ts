import { describe, expect, it } from 'vitest';

import { localeFromRoutePattern } from '$/i18n/i18n.utils';

describe('localeFromRoutePattern', () => {
  it('reads a non-default locale from the prefix of an injected route', () => {
    expect(localeFromRoutePattern('/fr/articles/[slug]')).toBe('fr');
    expect(localeFromRoutePattern('/ar')).toBe('ar');
  });

  it('gives the default locale to the unprefixed page routes', () => {
    expect(localeFromRoutePattern('/posts/[slug]')).toBe('en');
    expect(localeFromRoutePattern('/')).toBe('en');
  });

  it('does not mistake a segment that merely starts with a locale code', () => {
    expect(localeFromRoutePattern('/french-press')).toBe('en');
  });
});
