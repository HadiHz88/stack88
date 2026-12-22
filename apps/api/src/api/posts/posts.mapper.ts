import { postSchema, postSummarySchema, type Post, type PostSummary } from '@stack88/schemas';

import type { PostRow, PostSummaryRow } from './posts.types.js';

export function toPostSummary(row: PostSummaryRow): PostSummary {
  return postSummarySchema.parse({
    id: row.id,
    title: row.title,
    slug: row.slug,
    status: row.status,
    publishAt: row.publishAt?.toISOString() ?? null,
    author: row.author,
    categories: row.categories,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export function toPost(row: PostRow): Post {
  return postSchema.parse({ ...toPostSummary(row), body: row.body });
}
