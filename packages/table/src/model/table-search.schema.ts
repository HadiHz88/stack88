import { z } from 'zod';

import {
  TABLE_PAGE_SIZES,
  TABLE_SEARCH_MAX_LENGTH,
  TABLE_SORT_PATTERN,
} from './table.constants.js';

// Every field falls back to `undefined` instead of failing, so a hand-edited or stale URL still
// renders the table with its defaults.
export const tableSearchSchema = z.object({
  page: z.number().int().min(1).optional().catch(undefined),
  pageSize: z
    .number()
    .refine((size) => TABLE_PAGE_SIZES.some((allowed) => allowed === size))
    .optional()
    .catch(undefined),
  sort: z.string().regex(TABLE_SORT_PATTERN).optional().catch(undefined),
  q: z.string().trim().max(TABLE_SEARCH_MAX_LENGTH).optional().catch(undefined),
});
