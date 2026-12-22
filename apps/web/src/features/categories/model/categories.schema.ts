import { z } from 'zod';

import {
  CATEGORY_DEFAULT_SORT,
  CATEGORY_NAME_MAX_LENGTH,
  CATEGORY_NAME_MIN_LENGTH,
  CATEGORY_SORT_FIELDS,
  SLUGGABLE_PATTERN,
  sortSchema,
} from '@stack88/schemas';

import { CATEGORY_VALIDATION_KEYS } from '$/features/categories/model/categories.constants';

// The URL forgives a hand-edited sort, the API does not: an unknown one falls back to the default.
export const categoriesSortSchema = sortSchema(CATEGORY_SORT_FIELDS).catch(CATEGORY_DEFAULT_SORT);

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(CATEGORY_NAME_MIN_LENGTH, { error: CATEGORY_VALIDATION_KEYS.NAME_MIN })
    .max(CATEGORY_NAME_MAX_LENGTH, { error: CATEGORY_VALIDATION_KEYS.NAME_MAX })
    .regex(SLUGGABLE_PATTERN, { error: CATEGORY_VALIDATION_KEYS.NAME_LETTERS }),
});
