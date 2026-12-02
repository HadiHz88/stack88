import { describe, expect, it } from 'vitest';

import { byLocale, toSlug } from '$/lib/content.utils';

describe('byLocale', () => {
  it('keeps only the entries whose id carries the locale prefix', () => {
    const entries = [{ id: 'en/hello' }, { id: 'fr/hello' }, { id: 'en/shared-slugs' }];

    expect(entries.filter(byLocale('en'))).toEqual([{ id: 'en/hello' }, { id: 'en/shared-slugs' }]);
  });

  it('does not match a slug that merely starts with the locale code', () => {
    expect([{ id: 'fr/entretien' }].filter(byLocale('en'))).toEqual([]);
  });
});

describe('toSlug', () => {
  it('drops the locale prefix', () => {
    expect(toSlug('fr/hello-showcase')).toBe('hello-showcase');
  });

  it('keeps nested slug segments', () => {
    expect(toSlug('en/guides/getting-started')).toBe('guides/getting-started');
  });
});
