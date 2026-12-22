import { describe, expect, it } from 'vitest';

import { toCategory } from './categories.mapper.js';

const row = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  name: 'Engineering',
  slug: 'engineering',
  createdAt: new Date('2026-08-25T10:00:00.000Z'),
  updatedAt: new Date('2026-08-25T11:30:00.000Z'),
};

describe('toCategory', () => {
  it('writes the dates as ISO strings', () => {
    expect(toCategory(row)).toEqual({
      ...row,
      createdAt: '2026-08-25T10:00:00.000Z',
      updatedAt: '2026-08-25T11:30:00.000Z',
    });
  });

  it('refuses a row the contract would reject', () => {
    expect(() => toCategory({ ...row, slug: '' })).toThrow('slug');
  });
});
