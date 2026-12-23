import { categorySchema, type Category } from '@stack88/schemas';

import type { CategoryRow } from './categories.types.js';

export function toCategory(row: CategoryRow): Category {
  return categorySchema.parse({
    id: row.id,
    name: row.name,
    slug: row.slug,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}
