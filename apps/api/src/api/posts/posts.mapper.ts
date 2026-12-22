import { postSchema, postSummarySchema, type Post, type PostSummary } from '@stack88/schemas';

import { postCoverUrl } from './covers/post-covers.utils.js';
import type { PostRow, PostSummaryRow } from './posts.types.js';

export function toPostSummary(row: PostSummaryRow, baseUrl: string): PostSummary {
  return postSummarySchema.parse({
    id: row.id,
    title: row.title,
    slug: row.slug,
    status: row.status,
    publishAt: row.publishAt?.toISOString() ?? null,
    cover:
      row.coverKey === null
        ? null
        : { key: row.coverKey, url: postCoverUrl(baseUrl, row.coverKey), alt: row.coverAlt },
    author: row.author,
    categories: row.categories,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export function toPost(row: PostRow, baseUrl: string): Post {
  return postSchema.parse({ ...toPostSummary(row, baseUrl), body: row.body });
}
