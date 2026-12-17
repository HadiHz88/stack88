import { describe, expect, it } from 'vitest';

import { tableSearchSchema } from '../model/table-search.schema.js';
import { TABLE_SEARCH_MAX_LENGTH } from '../model/table.constants.js';
import {
  pageRange,
  paginationPatch,
  readPagination,
  readSorting,
  searchPatch,
  sortingPatch,
} from './table-search.utils.js';

describe('table search', () => {
  it('drops invalid URL values instead of failing', () => {
    expect(tableSearchSchema.parse({ page: 0, pageSize: 33, sort: 'a b', q: '  ada ' })).toEqual({
      page: undefined,
      pageSize: undefined,
      sort: undefined,
      q: 'ada',
    });
  });

  it('reads a descending sort from a leading dash', () => {
    expect(readSorting('-createdAt')).toEqual([{ id: 'createdAt', desc: true }]);
    expect(readSorting('name')).toEqual([{ id: 'name', desc: false }]);
    expect(readSorting(undefined)).toEqual([]);
  });

  it('keeps defaults out of the URL', () => {
    const first = readPagination({});

    expect(first).toEqual({ pageIndex: 0, pageSize: 20 });
    expect(paginationPatch({ pageIndex: 2, pageSize: 20 }, first)).toEqual({
      page: 3,
      pageSize: undefined,
    });
    expect(sortingPatch([{ id: 'createdAt', desc: true }], '-createdAt')).toEqual({
      sort: undefined,
      page: undefined,
    });
    expect(searchPatch('   ')).toEqual({ q: undefined, page: undefined });
  });

  it('cuts a search to the length the URL schema accepts', () => {
    const patch = searchPatch(` ${'a'.repeat(TABLE_SEARCH_MAX_LENGTH + 1)}`);

    expect(patch.q).toBe('a'.repeat(TABLE_SEARCH_MAX_LENGTH));
    expect(tableSearchSchema.parse(patch).q).toBe(patch.q);
  });

  it('returns to the first page when the page size changes', () => {
    expect(paginationPatch({ pageIndex: 4, pageSize: 50 }, { pageIndex: 4, pageSize: 20 })).toEqual(
      { page: undefined, pageSize: 50 },
    );
  });

  it('describes the visible range of rows', () => {
    expect(pageRange({ pageIndex: 1, pageSize: 20 }, 42)).toEqual({ from: 21, to: 40 });
    expect(pageRange({ pageIndex: 2, pageSize: 20 }, 42)).toEqual({ from: 41, to: 42 });
    expect(pageRange({ pageIndex: 0, pageSize: 20 }, 0)).toEqual({ from: 0, to: 0 });
    expect(pageRange({ pageIndex: 8, pageSize: 20 }, 45)).toEqual({ from: 0, to: 0 });
  });
});
