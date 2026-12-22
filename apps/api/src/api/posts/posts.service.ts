import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, sql, type SQL } from 'drizzle-orm';

import {
  POST_PUBLISHED,
  type CreatePostInput,
  type MyPostListQuery,
  type Post,
  type PostListQuery,
  type PostPage,
  type UpdatePostInput,
} from '@stack88/schemas';

import type { SessionUser } from '../../core/auth/auth.types.js';
import type { DrizzleDb } from '../../database/database.types.js';
import {
  containsFilter,
  orderBySort,
  pageWindow,
  toPage,
} from '../../database/pagination.utils.js';
import { postCategories, posts } from '../../database/schema/posts.js';
import { toSlug } from '../../database/slug.utils.js';
import { categoryFilter } from './posts-filter.utils.js';
import { POST_RELATIONS } from './posts.constants.js';
import { toPost, toPostSummary } from './posts.mapper.js';
import type { PostRow, PostsTable, PostTransaction } from './posts.types.js';
import { canEditPost, canViewPost, toPostColumns, toPostWriteError } from './posts.utils.js';

@Injectable()
export class PostsService {
  constructor(@InjectDrizzle() private readonly db: DrizzleDb) {}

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

  async getBySlug(slug: string, viewer: SessionUser | undefined): Promise<Post> {
    const row = await this.db.query.posts.findFirst({ where: { slug }, with: POST_RELATIONS });

    if (row === undefined || !canViewPost(row, viewer)) {
      throw new NotFoundException();
    }

    return toPost(row);
  }

  async create(authorId: string, { categoryIds, ...fields }: CreatePostInput): Promise<Post> {
    const id = await this.write(async (tx) => {
      const [created] = await tx
        .insert(posts)
        .values({ ...toPostColumns(fields, fields.status), authorId, slug: toSlug(fields.title) })
        .returning({ id: posts.id });

      if (created === undefined) {
        throw new Error('Insert into posts returned no row.');
      }

      await this.linkCategories(tx, created.id, categoryIds);
      return created.id;
    });

    return toPost(await this.findById(id));
  }

  // The slug stays as it was, so links to the post keep working under a new title.
  async update(
    id: string,
    editor: SessionUser,
    { categoryIds, ...fields }: UpdatePostInput,
  ): Promise<Post> {
    const row = await this.findEditable(id, editor);
    await this.write(async (tx) => {
      // Set by hand because Drizzle refuses an update without values, which a change of
      // categories alone would be.
      await tx
        .update(posts)
        .set({ ...toPostColumns(fields, fields.status ?? row.status), updatedAt: new Date() })
        .where(eq(posts.id, id));

      if (categoryIds !== undefined) {
        await tx.delete(postCategories).where(eq(postCategories.postId, id));
        await this.linkCategories(tx, id, categoryIds);
      }
    });

    return toPost(await this.findById(id));
  }

  async remove(id: string, editor: SessionUser): Promise<Post> {
    const row = await this.findEditable(id, editor);
    await this.db.delete(posts).where(eq(posts.id, id));

    return toPost(row);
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
      rows.map((row) => toPostSummary(row)),
      total,
      query,
    );
  }

  private async findById(id: string): Promise<PostRow> {
    const row = await this.db.query.posts.findFirst({ where: { id }, with: POST_RELATIONS });

    if (row === undefined) {
      throw new NotFoundException();
    }

    return row;
  }

  // Someone else's draft answers 404 like a post that never existed: a 403 would confirm it does.
  private async findEditable(id: string, editor: SessionUser): Promise<PostRow> {
    const row = await this.findById(id);

    if (!canViewPost(row, editor)) {
      throw new NotFoundException();
    }

    if (!canEditPost(row, editor)) {
      throw new ForbiddenException();
    }

    return row;
  }

  private async write<TResult>(run: (tx: PostTransaction) => Promise<TResult>): Promise<TResult> {
    try {
      return await this.db.transaction(run);
    } catch (error) {
      throw toPostWriteError(error);
    }
  }

  private async linkCategories(
    tx: PostTransaction,
    postId: string,
    categoryIds: readonly string[],
  ): Promise<void> {
    const links = [...new Set(categoryIds)].map((categoryId) => ({ postId, categoryId }));

    if (links.length > 0) {
      await tx.insert(postCategories).values(links);
    }
  }
}
