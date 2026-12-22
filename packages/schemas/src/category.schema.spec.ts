import { describe, expect, it } from 'vitest';

import { categoryListQuerySchema, categorySchema, saveCategorySchema } from './category.schema.js';
import { PAGE_SIZE_DEFAULT } from './page.constants.js';

const validCategory = {
  id: '5f7c1f6e-9c3b-4a2e-8c1d-2f4b6a8e0d13',
  name: 'Engineering',
  slug: 'engineering',
  createdAt: '2026-08-25T10:00:00.000Z',
  updatedAt: '2026-08-25T10:00:00.000Z',
};

describe('categorySchema', () => {
  it('accepts a well-formed category', () => {
    expect(categorySchema.parse(validCategory)).toEqual(validCategory);
  });

  it('rejects an empty slug', () => {
    expect(() => categorySchema.parse({ ...validCategory, slug: '' })).toThrow();
  });
});

describe('categoryListQuerySchema', () => {
  it('defaults to the first page, by name', () => {
    expect(categoryListQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: PAGE_SIZE_DEFAULT,
      sort: 'name',
    });
  });

  it('rejects a sort key outside the allowed fields', () => {
    expect(() => categoryListQuerySchema.parse({ sort: 'id' })).toThrow();
  });
});

describe('saveCategorySchema', () => {
  it('trims the name', () => {
    expect(saveCategorySchema.parse({ name: '  الهندسة ' })).toEqual({ name: 'الهندسة' });
  });

  it.each(['', '   ', '!?', '🎉'])('rejects %j, which leaves nothing for a slug', (name) => {
    expect(() => saveCategorySchema.parse({ name })).toThrow();
  });
});
