import { and, eq, exists, type SQL } from 'drizzle-orm';

import type { DrizzleDb } from '../../database/database.types.js';
import { categories } from '../../database/schema/categories.js';
import { postCategories } from '../../database/schema/posts.js';
import type { PostsTable } from './posts.types.js';

// A join would repeat a post once per matching row and throw off both the page and the total.
export function categoryFilter(
  db: DrizzleDb,
  table: PostsTable,
  slug: string | undefined,
): SQL | undefined {
  if (slug === undefined) {
    return undefined;
  }

  return exists(
    db
      .select({ postId: postCategories.postId })
      .from(postCategories)
      .innerJoin(categories, eq(categories.id, postCategories.categoryId))
      .where(and(eq(postCategories.postId, table.id), eq(categories.slug, slug))),
  );
}
