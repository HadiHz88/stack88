import { sql, type SQL } from 'drizzle-orm';
import { PgDialect, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { describe, expect, it } from 'vitest';

import { containsFilter, orderBySort, pageWindow, toPage } from './pagination.utils.js';

const posts = pgTable('posts', { id: uuid('id').primaryKey(), title: text('title').notNull() });
const dialect = new PgDialect();

function render(parts: SQL[]) {
  return dialect.sqlToQuery(sql.join(parts, sql`, `));
}

describe('pageWindow', () => {
  it('turns a one-based page into a limit and offset', () => {
    expect(pageWindow({ page: 1, pageSize: 20 })).toEqual({ limit: 20, offset: 0 });
    expect(pageWindow({ page: 3, pageSize: 10 })).toEqual({ limit: 10, offset: 20 });
  });
});

describe('orderBySort', () => {
  const columns = { title: posts.title };

  it('sorts ascending and closes the order with the tiebreaker', () => {
    expect(render(orderBySort('title', columns, posts.id)).sql).toBe(
      '"posts"."title" asc, "posts"."id" asc',
    );
  });

  it('sorts descending on a "-" prefix', () => {
    expect(render(orderBySort('-title', columns, posts.id)).sql).toBe(
      '"posts"."title" desc, "posts"."id" asc',
    );
  });
});

describe('containsFilter', () => {
  it('skips an absent or empty search', () => {
    expect(containsFilter(posts.title, undefined)).toBeUndefined();
    expect(containsFilter(posts.title, '')).toBeUndefined();
  });

  it('matches anywhere, case-insensitively, with LIKE wildcards escaped', () => {
    const filter = containsFilter(posts.title, String.raw`50%_off\now`);

    expect(filter && dialect.sqlToQuery(filter)).toEqual({
      sql: '"posts"."title" ilike $1',
      params: [String.raw`%50\%\_off\\now%`],
    });
  });
});

describe('toPage', () => {
  it('keeps the total when the page is past the end', () => {
    expect(toPage([], 4, { page: 9, pageSize: 20 })).toEqual({
      items: [],
      total: 4,
      page: 9,
      pageSize: 20,
    });
  });
});
