import type { z } from 'zod';

import type {
  categoryListQuerySchema,
  categoryPageSchema,
  categoryParamsSchema,
  categorySchema,
  categorySummarySchema,
  saveCategorySchema,
} from './category.schema.js';

export type Category = z.infer<typeof categorySchema>;

export type CategorySummary = z.infer<typeof categorySummarySchema>;

export type CategoryListQuery = z.infer<typeof categoryListQuerySchema>;

export type CategoryPage = z.infer<typeof categoryPageSchema>;

export type CategoryParams = z.infer<typeof categoryParamsSchema>;

export type SaveCategoryInput = z.infer<typeof saveCategorySchema>;
