import type { PaginationState, SortingState } from '@tanstack/react-table';

import {
  TABLE_DEFAULT_PAGE_SIZE,
  TABLE_DESCENDING_PREFIX,
  TABLE_SEARCH_MAX_LENGTH,
} from '../model/table.constants.js';
import type { TableSearch } from '../model/table.types.js';

export function readSorting(sort: string | undefined): SortingState {
  if (sort === undefined || sort.length === 0) {
    return [];
  }

  const desc = sort.startsWith(TABLE_DESCENDING_PREFIX);

  return [{ id: desc ? sort.slice(TABLE_DESCENDING_PREFIX.length) : sort, desc }];
}

function writeSorting(sorting: SortingState): string | undefined {
  const [first] = sorting;

  if (first === undefined) {
    return undefined;
  }

  return first.desc ? `${TABLE_DESCENDING_PREFIX}${first.id}` : first.id;
}

export function readPagination(search: TableSearch): PaginationState {
  return {
    pageIndex: (search.page ?? 1) - 1,
    pageSize: search.pageSize ?? TABLE_DEFAULT_PAGE_SIZE,
  };
}

// Defaults are written as `undefined` so the URL only carries what differs from them, and a
// new page size starts again from the first page.
export function paginationPatch(next: PaginationState, previous: PaginationState): TableSearch {
  const sizeChanged = next.pageSize !== previous.pageSize;
  const pageIndex = sizeChanged ? 0 : next.pageIndex;

  return {
    page: pageIndex === 0 ? undefined : pageIndex + 1,
    pageSize: next.pageSize === TABLE_DEFAULT_PAGE_SIZE ? undefined : next.pageSize,
  };
}

export function sortingPatch(next: SortingState, defaultSort: string | undefined): TableSearch {
  const sort = writeSorting(next);

  return { sort: sort === defaultSort ? undefined : sort, page: undefined };
}

// `tableSearchSchema` drops a longer `q` from the URL, which would clear the search instead of
// keeping its first characters.
export function normalizeSearch(query: string): string {
  return query.trim().slice(0, TABLE_SEARCH_MAX_LENGTH);
}

export function searchPatch(query: string): TableSearch {
  const q = normalizeSearch(query);

  return { q: q.length === 0 ? undefined : q, page: undefined };
}

// A page past the last row (a stale link, rows deleted since) shows no rows, like an empty table.
export function pageRange(pagination: PaginationState, rowCount: number) {
  const from = pagination.pageIndex * pagination.pageSize + 1;

  if (from > rowCount) {
    return { from: 0, to: 0 };
  }

  return { from, to: Math.min(from + pagination.pageSize - 1, rowCount) };
}
