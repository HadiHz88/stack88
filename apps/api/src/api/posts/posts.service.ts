import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';

import type { CreatePostInput, Post, UpdatePostInput } from '@stack88/schemas';

import { appConfig, type AppConfig } from '../../config/configs/app.config.js';
import type { SessionUser } from '../../core/auth/auth.types.js';
import type { DrizzleDb } from '../../database/database.types.js';
import { postCategories, posts } from '../../database/schema/posts.js';
import { toSlug } from '../../database/slug.utils.js';
import { PostCoversService } from './covers/post-covers.service.js';
import { POST_RELATIONS } from './posts.constants.js';
import { toPost } from './posts.mapper.js';
import type { PostRow, PostTransaction } from './posts.types.js';
import { canEditPost, canViewPost, toPostColumns, toPostWriteError } from './posts.utils.js';

@Injectable()
export class PostsService {
  constructor(
    @InjectDrizzle() private readonly db: DrizzleDb,
    private readonly covers: PostCoversService,
    @Inject(appConfig.KEY) private readonly config: AppConfig,
  ) {}

  async getBySlug(slug: string, viewer: SessionUser | undefined): Promise<Post> {
    const row = await this.db.query.posts.findFirst({ where: { slug }, with: POST_RELATIONS });

    if (row === undefined || !canViewPost(row, viewer)) {
      throw new NotFoundException();
    }

    return toPost(row, this.config.publicUrl);
  }

  async create(
    authorId: string,
    { categoryIds, cover, ...fields }: CreatePostInput,
  ): Promise<Post> {
    const coverColumns = await this.covers.toColumns(cover, {
      editorId: authorId,
      currentKey: null,
    });
    const id = await this.write(async (tx) => {
      const [created] = await tx
        .insert(posts)
        .values({
          ...toPostColumns(fields, fields.status),
          ...coverColumns,
          authorId,
          slug: toSlug(fields.title),
        })
        .returning({ id: posts.id });

      if (created === undefined) {
        throw new Error('Insert into posts returned no row.');
      }

      await this.linkCategories(tx, created.id, categoryIds);
      return created.id;
    });

    return toPost(await this.findById(id), this.config.publicUrl);
  }

  // The slug stays as it was, so links to the post keep working under a new title.
  async update(
    id: string,
    editor: SessionUser,
    { categoryIds, cover, ...fields }: UpdatePostInput,
  ): Promise<Post> {
    const row = await this.findEditable(id, editor);
    const coverColumns = await this.covers.toColumns(cover, {
      editorId: editor.id,
      currentKey: row.coverKey,
    });
    await this.write(async (tx) => {
      // Set by hand because Drizzle refuses an update without values, which a change of
      // categories alone would be.
      await tx
        .update(posts)
        .set({
          ...toPostColumns(fields, fields.status ?? row.status),
          ...coverColumns,
          updatedAt: new Date(),
        })
        .where(eq(posts.id, id));

      if (categoryIds !== undefined) {
        await tx.delete(postCategories).where(eq(postCategories.postId, id));
        await this.linkCategories(tx, id, categoryIds);
      }
    });

    if (coverColumns.coverKey !== undefined) {
      await this.covers.discard(row.coverKey);
    }

    return toPost(await this.findById(id), this.config.publicUrl);
  }

  async remove(id: string, editor: SessionUser): Promise<Post> {
    const row = await this.findEditable(id, editor);
    const [deleted] = await this.db
      .delete(posts)
      .where(eq(posts.id, id))
      .returning({ coverKey: posts.coverKey });
    await this.covers.discard(deleted?.coverKey);

    return toPost(row, this.config.publicUrl);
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
