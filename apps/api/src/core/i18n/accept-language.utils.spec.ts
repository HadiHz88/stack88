import { describe, expect, it } from 'vitest';

import { parseAcceptLanguage } from './accept-language.utils.js';

describe('parseAcceptLanguage', () => {
  it('orders tags by quality weight and ignores wildcards or invalid weights', () => {
    expect(parseAcceptLanguage('en;q=0.7, fr-FR, *;q=0.5, de;q=0, es;q=bad')).toEqual([
      'fr-FR',
      'en',
    ]);
  });

  it('returns an empty list for missing headers', () => {
    expect(parseAcceptLanguage(undefined)).toEqual([]);
    expect(parseAcceptLanguage('')).toEqual([]);
  });
});
