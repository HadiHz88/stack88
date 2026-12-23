import { defineRelationsPart, isNotNull } from 'drizzle-orm';
import {
  foreignKey,
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

import { POST_DRAFT, POST_STATUSES } from '@stack88/schemas';

import {
  POST_CATEGORY_CONSTRAINT,
  POST_COVER_CONSTRAINT,
  POST_SLUG_CONSTRAINT,
} from '../constraints.constants.js';
import { categories } from './categories.js';
import { timestamps, uuidPrimaryKey } from './columns.js';
import { users } from './users.js';

export const postStatus = pgEnum('post_status', POST_STATUSES);

export const posts = pgTable(
  'posts',
  {
    id: uuidPrimaryKey(),
    authorId: uuid('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(POST_SLUG_CONSTRAINT),
    body: text('body').default('').notNull(),
    status: postStatus('status').default(POST_DRAFT).notNull(),
    publishAt: timestamp('publish_at', { withTimezone: true }),
    // Unique, so deleting one post's cover never takes another's with it.
    coverKey: text('cover_key').unique(POST_COVER_CONSTRAINT),
    coverAlt: text('cover_alt').default('').notNull(),
    ...timestamps(),
  },
  (table) => [
    index('posts_author_id_idx').on(table.authorId),
    index('posts_status_created_at_idx').on(table.status, table.createdAt),
    index('posts_publish_at_idx').on(table.publishAt).where(isNotNull(table.publishAt)),
  ],
);

export const postCategories = pgTable(
  'post_categories',
  {
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.postId, table.categoryId] }),
    foreignKey({
      name: POST_CATEGORY_CONSTRAINT,
      columns: [table.categoryId],
      foreignColumns: [categories.id],
    }).onDelete('cascade'),
    index('post_categories_category_id_idx').on(table.categoryId),
  ],
);

// `users` gets no relation here: relations.ts spreads the parts, so a second `users` entry would
// replace the one in authRelations.
export const postRelations = defineRelationsPart(
  { users, posts, categories, postCategories },
  (r) => ({
    posts: {
      author: r.one.users({
        from: r.posts.authorId,
        to: r.users.id,
        optional: false,
      }),
      categories: r.many.categories({
        from: r.posts.id.through(r.postCategories.postId),
        to: r.categories.id.through(r.postCategories.categoryId),
      }),
    },
  }),
);
