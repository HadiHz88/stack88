import { describe, expect, it } from 'vitest';

import { alternateHrefs, localeFromUrl, localizedHref } from '$/i18n/routes.utils';

describe('localeFromUrl', () => {
  it('reads a non-default locale from the first path segment', () => {
    expect(localeFromUrl('/fr/posts/hello')).toBe('fr');
    expect(localeFromUrl('/ar/')).toBe('ar');
  });

  it('falls back to the default locale for unprefixed paths', () => {
    expect(localeFromUrl('/posts/hello')).toBe('en');
    expect(localeFromUrl('/')).toBe('en');
  });

  it('treats the default locale as a normal segment, since it is never prefixed', () => {
    expect(localeFromUrl('/en/posts/hello')).toBe('en');
  });

  it('does not mistake a slug that merely starts with a locale code', () => {
    expect(localeFromUrl('/french-press')).toBe('en');
  });
});

describe('localizedHref', () => {
  it('leaves default-locale paths untouched', () => {
    expect(localizedHref('/posts/hello', { locale: 'en' })).toBe('/posts/hello');
    expect(localizedHref('/', { locale: 'en' })).toBe('/');
  });

  it('prefixes non-default locales', () => {
    expect(localizedHref('/posts/hello', { locale: 'fr' })).toBe('/fr/posts/hello');
    expect(localizedHref('/', { locale: 'fr' })).toBe('/fr/');
  });
});

describe('alternateHrefs', () => {
  it('maps every locale to the same page', () => {
    expect(alternateHrefs('/fr/posts/hello')).toEqual({
      en: '/posts/hello',
      fr: '/fr/posts/hello',
      ar: '/ar/posts/hello',
    });
  });

  it('preserves query and hash', () => {
    expect(alternateHrefs('/posts/hello?page=2#top')).toEqual({
      en: '/posts/hello?page=2#top',
      fr: '/fr/posts/hello?page=2#top',
      ar: '/ar/posts/hello?page=2#top',
    });
  });
});
