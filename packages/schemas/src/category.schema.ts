import { z } from 'zod';

import {
  CATEGORY_DEFAULT_SORT,
  CATEGORY_NAME_MAX_LENGTH,
  CATEGORY_NAME_MIN_LENGTH,
  CATEGORY_SORT_FIELDS,
} from './category.constants.js';
import { pageQuerySchema, pageSchema, sortSchema } from './page.schema.js';
import { SLUGGABLE_PATTERN } from './slug.constants.js';

export const categorySchema = z.object({
  id: z.uuid(),
  name: z.string().min(CATEGORY_NAME_MIN_LENGTH).max(CATEGORY_NAME_MAX_LENGTH),
  slug: z.string().min(1),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const categorySummarySchema = categorySchema.pick({ id: true, name: true, slug: true });

export const categoryListQuerySchema = pageQuerySchema.extend({
  sort: sortSchema(CATEGORY_SORT_FIELDS).default(CATEGORY_DEFAULT_SORT),
});

export const categoryPageSchema = pageSchema(categorySchema);

export const categoryParamsSchema = z.object({ id: z.uuid() });

export const saveCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(CATEGORY_NAME_MIN_LENGTH)
    .max(CATEGORY_NAME_MAX_LENGTH)
    .regex(SLUGGABLE_PATTERN),
});
