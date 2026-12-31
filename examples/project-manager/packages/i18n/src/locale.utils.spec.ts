import { describe, expect, it } from 'vitest';

import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from './locale.constants.js';
import { isLocale, localeDirection, matchLocale } from './locale.utils.js';

describe('@project-manager/i18n locale helpers', () => {
  it('validates and matches supported locales from BCP-47 tags', () => {
    expect(SUPPORTED_LOCALES).toEqual(['en', 'fr', 'ar']);
    expect(DEFAULT_LOCALE).toBe('en');
    expect(isLocale('en')).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(matchLocale('fr-CA')).toBe('fr');
    expect(matchLocale('EN_us')).toBe('en');
    expect(matchLocale('es-ES')).toBeUndefined();
    expect(matchLocale(undefined)).toBeUndefined();
    expect(matchLocale('ar-LB')).toBe('ar');
  });

  it('reads Arabic right to left and every other locale left to right', () => {
    expect(localeDirection('ar')).toBe('rtl');
    expect(localeDirection('en')).toBe('ltr');
    expect(localeDirection('fr')).toBe('ltr');
  });
});
