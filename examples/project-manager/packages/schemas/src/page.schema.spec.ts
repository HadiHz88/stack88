import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { PAGE_SIZE_DEFAULT, PAGE_SIZE_MAX } from './page.constants.js';
import { pageQuerySchema, pageSchema, sortSchema } from './page.schema.js';

describe('pageQuerySchema', () => {
  it('defaults to the first page at the default size', () => {
    expect(pageQuerySchema.parse({})).toEqual({ page: 1, pageSize: PAGE_SIZE_DEFAULT });
  });

  it('coerces query-string numbers and trims the search', () => {
    expect(pageQuerySchema.parse({ page: '3', pageSize: '50', q: '  ada ' })).toEqual({
      page: 3,
      pageSize: 50,
      q: 'ada',
    });
  });

  it('rejects a page below one, a fractional page and a size above the maximum', () => {
    expect(() => pageQuerySchema.parse({ page: '0' })).toThrow();
    expect(() => pageQuerySchema.parse({ page: '1.5' })).toThrow();
    expect(() => pageQuerySchema.parse({ pageSize: String(PAGE_SIZE_MAX + 1) })).toThrow();
  });

  it('rejects text where a number belongs', () => {
    expect(() => pageQuerySchema.parse({ page: 'two' })).toThrow();
  });
});

describe('sortSchema', () => {
  const sort = sortSchema(['name', 'createdAt']);

  it('accepts each field ascending and descending', () => {
    expect(sort.options).toEqual(['name', '-name', 'createdAt', '-createdAt']);
  });

  it('rejects a field outside the list', () => {
    expect(() => sort.parse('-password')).toThrow();
  });
});

describe('pageSchema', () => {
  const page = pageSchema(z.object({ id: z.string() }));

  it('accepts an empty page past the end', () => {
    const empty = { items: [], total: 4, page: 9, pageSize: 20 };

    expect(page.parse(empty)).toEqual(empty);
  });

  it('rejects a negative total', () => {
    expect(() => page.parse({ items: [], total: -1, page: 1, pageSize: 20 })).toThrow();
  });
});
