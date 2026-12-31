import { z } from 'zod';

import {
  PAGE_DEFAULT,
  PAGE_SEARCH_MAX_LENGTH,
  PAGE_SIZE_DEFAULT,
  PAGE_SIZE_MAX,
  SORT_DESCENDING_PREFIX,
} from './page.constants.js';

// Query strings arrive as text, hence the coercion. Nothing falls back on a bad value: the API
// answers it with a 400, unlike the web's URL schema, which forgives a hand-edited address.
export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(PAGE_DEFAULT),
  pageSize: z.coerce.number().int().min(1).max(PAGE_SIZE_MAX).default(PAGE_SIZE_DEFAULT),
  q: z.string().trim().max(PAGE_SEARCH_MAX_LENGTH).optional(),
});

export function sortSchema<const TField extends string>(fields: readonly [TField, ...TField[]]) {
  const keys = fields.flatMap((field) => [field, `${SORT_DESCENDING_PREFIX}${field}` as const]);

  return z.enum(keys);
}

export function pageSchema<TItem extends z.ZodType>(item: TItem) {
  return z.object({
    items: z.array(item),
    total: z.number().int().min(0),
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1).max(PAGE_SIZE_MAX),
  });
}
