import type { z } from 'zod';

import type { SORT_DESCENDING_PREFIX } from './page.constants.js';
import type { pageQuerySchema } from './page.schema.js';

export type PageQuery = z.infer<typeof pageQuerySchema>;

export type SortKey<TField extends string> = TField | `${typeof SORT_DESCENDING_PREFIX}${TField}`;

export type Page<TItem> = {
  items: TItem[];
  total: number;
  page: number;
  pageSize: number;
};
