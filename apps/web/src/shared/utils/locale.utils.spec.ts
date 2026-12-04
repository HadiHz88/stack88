import { describe, expect, it } from 'vitest';

import { localeEndonym } from './locale.utils';

describe('localeEndonym', () => {
  it('names each language in itself, capitalised', () => {
    expect(localeEndonym('en')).toBe('English');
    expect(localeEndonym('fr')).toBe('Français');
  });
});
