import { Inject, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, sql, type SQL } from 'drizzle-orm';

import {
  POST_PUBLISHED,
  type MyPostListQuery,
  type PostListQuery,
  type PostPage,
} from '@stack88/schemas';

import { appConfig, type AppConfig } from '../../config/configs/app.config.js';
import type { DrizzleDb } from '../../database/database.types.js';
import {
  containsFilter,
  orderBySort,
  pageWindow,
  toPage,
} from '../../database/pagination.utils.js';
import { posts } from '../../database/schema/posts.js';
import { categoryFilter } from './posts-filter.utils.js';
import { POST_RELATIONS } from './posts.constants.js';
import { toPostSummary } from './posts.mapper.js';
import type { PostsTable } from './posts.types.js';

@Injectable()
export class PostsListService {
  constructor(
    @InjectDrizzle() private readonly db: DrizzleDb,
    @Inject(appConfig.KEY) private readonly config: AppConfig,
  ) {}

  listPublished(query: PostListQuery): Promise<PostPage> {
    return this.page(query, (table) => eq(table.status, POST_PUBLISHED));
  }

  listMine(authorId: string, { status, ...query }: MyPostListQuery): Promise<PostPage> {
    return this.page(query, (table) =>
      and(
        eq(table.authorId, authorId),
        status === undefined ? undefined : eq(table.status, status),
      ),
    );
  }

  private async page(
    query: PostListQuery,
    scope: (table: PostsTable) => SQL | undefined,
  ): Promise<PostPage> {
    // Relational queries alias the table, so the filter takes whichever one it runs against.
    // `and()` is typed as possibly empty; if it ever were, match nothing rather than every draft.
    const where = (table: PostsTable) =>
      and(
        scope(table),
        containsFilter(table.title, query.q),
        categoryFilter(this.db, table, query.category),
      ) ?? sql`false`;
    const [rows, total] = await Promise.all([
      this.db.query.posts.findMany({
        columns: { body: false },
        where: { RAW: where },
        with: POST_RELATIONS,
        orderBy: (table) =>
          orderBySort(query.sort, { title: table.title, createdAt: table.createdAt }, table.id),
        ...pageWindow(query),
      }),
      this.db.$count(posts, where(posts)),
    ]);

    return toPage(
      rows.map((row) => toPostSummary(row, this.config.publicUrl)),
      total,
      query,
    );
  }
}
