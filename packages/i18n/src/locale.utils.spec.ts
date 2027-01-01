import { describe, expect, it } from 'vitest';

import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from './locale.constants.js';
import { isLocale, localeDirection, matchLocale } from './locale.utils.js';

describe('@stack88/i18n locale helpers', () => {
  it('falls back to a locale the project ships', () => {
    expect(SUPPORTED_LOCALES).toContain(DEFAULT_LOCALE);
  });

  it.each(SUPPORTED_LOCALES)(
    'matches %s from BCP-47 tags, whatever their region or case',
    (code) => {
      expect(isLocale(code)).toBe(true);
      expect(matchLocale(code)).toBe(code);
      expect(matchLocale(`${code}-CA`)).toBe(code);
      expect(matchLocale(`${code.toUpperCase()}_us`)).toBe(code);
    },
  );

  it('matches no locale the project does not ship', () => {
    expect(isLocale('xx')).toBe(false);
    expect(matchLocale('xx-ES')).toBeUndefined();
    expect(matchLocale(undefined)).toBeUndefined();
  });

  it('reads Arabic right to left, and English and French left to right', () => {
    expect(localeDirection('ar')).toBe('rtl');
    expect(localeDirection('en')).toBe('ltr');
    expect(localeDirection('fr')).toBe('ltr');
  });
});
