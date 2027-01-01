import { asc, desc, ilike, type AnyColumn, type SQL } from 'drizzle-orm';

import {
  SORT_DESCENDING_PREFIX,
  type Page,
  type PageQuery,
  type SortKey,
} from '@project-manager/schemas';

type PageWindow = Pick<PageQuery, 'page' | 'pageSize'>;

export function pageWindow({ page, pageSize }: PageWindow) {
  return { limit: pageSize, offset: (page - 1) * pageSize };
}

// Offset pages are only stable when the order is total, so the tiebreaker (a unique column such
// as the primary key) always closes the ORDER BY.
export function orderBySort<TField extends string>(
  sort: SortKey<TField>,
  columns: Record<TField, AnyColumn>,
  tiebreaker: AnyColumn,
): SQL[] {
  const descending = sort.startsWith(SORT_DESCENDING_PREFIX);
  const field = descending ? sort.slice(SORT_DESCENDING_PREFIX.length) : sort;
  const column = new Map<string, AnyColumn>(Object.entries(columns)).get(field);

  if (column === undefined) {
    throw new Error(`No column is mapped to the sort key "${sort}"`);
  }

  return [descending ? desc(column) : asc(column), asc(tiebreaker)];
}

export function containsFilter(column: AnyColumn, q: string | undefined): SQL | undefined {
  if (q === undefined || q.length === 0) {
    return undefined;
  }

  return ilike(column, `%${q.replaceAll(/[\\%_]/g, String.raw`\$&`)}%`);
}

export function toPage<TItem>(items: TItem[], total: number, query: PageWindow): Page<TItem> {
  return { items, total, page: query.page, pageSize: query.pageSize };
}
