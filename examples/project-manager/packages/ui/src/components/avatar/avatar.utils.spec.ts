import { describe, expect, it } from 'vitest';

import { initialsOf } from './avatar.utils.js';

describe('initialsOf', () => {
  it('takes the first letters of the first and last words', () => {
    expect(initialsOf('Ada King Lovelace')).toBe('AL');
  });

  it('uses one letter for a single word', () => {
    expect(initialsOf('ada')).toBe('A');
  });

  it('ignores surrounding and repeated whitespace', () => {
    expect(initialsOf('  Grace   Hopper ')).toBe('GH');
  });

  it('falls back to a question mark for an empty name', () => {
    expect(initialsOf('   ')).toBe('?');
  });
});
