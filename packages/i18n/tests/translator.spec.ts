import { describe, expect, it } from 'vitest';

import {
  createTranslator,
  DEFAULT_LOCALE,
  interpolate,
  isLocale,
  matchLocale,
  SUPPORTED_LOCALES,
} from '../src/index.js';

describe('@monostack-kit/i18n helpers', () => {
  it('validates and matches locales from BCP-47 tags', () => {
    expect(SUPPORTED_LOCALES).toEqual(['en', 'fr']);
    expect(DEFAULT_LOCALE).toBe('en');
    expect(isLocale('en')).toBe(true);
    expect(isLocale('de')).toBe(false);
    expect(matchLocale('fr-CA')).toBe('fr');
    expect(matchLocale('EN_us')).toBe('en');
    expect(matchLocale('es-ES')).toBeUndefined();
    expect(matchLocale(undefined)).toBeUndefined();
  });

  it('interpolates {var} placeholders and leaves unknown keys intact', () => {
    expect(interpolate('Hello {name}, count {count}.', { name: 'Ada', count: 2 })).toBe(
      'Hello Ada, count 2.',
    );
    expect(interpolate('Hello {unknown}.', { name: 'Ada' })).toBe('Hello {unknown}.');
  });

  it('translates typed keys with fallback to the default locale', () => {
    const t = createTranslator({
      en: { greeting: 'Hello {name}.', nested: { label: 'Home' } },
      fr: { greeting: 'Bonjour {name}.', nested: { label: 'Accueil' } },
    });

    expect(t('en', 'greeting', { name: 'Ada' })).toBe('Hello Ada.');
    expect(t('fr', 'nested.label')).toBe('Accueil');
  });
});
