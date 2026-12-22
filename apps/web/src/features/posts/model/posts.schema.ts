import { z } from 'zod';

import {
  categorySummarySchema,
  POST_BODY_MAX_LENGTH,
  POST_CATEGORIES_MAX,
  POST_COVER_ALT_MAX_LENGTH,
  POST_DEFAULT_SORT,
  POST_SORT_FIELDS,
  POST_TITLE_MAX_LENGTH,
  POST_TITLE_MIN_LENGTH,
  postCoverSchema,
  postStatusSchema,
  SLUGGABLE_PATTERN,
  sortSchema,
} from '@stack88/schemas';
import { tableSearchSchema } from '@stack88/table';

import { POST_VALIDATION_KEYS, POSTS_SCOPES } from '$/features/posts/model/posts.constants';

export const postsScopeSchema = z.enum(POSTS_SCOPES);

export const postsSearchSchema = tableSearchSchema.extend({
  scope: postsScopeSchema.optional().catch(undefined),
  category: z.string().min(1).optional().catch(undefined),
  status: postStatusSchema.optional().catch(undefined),
});

// The URL forgives a hand-edited sort, the API does not: an unknown one falls back to the default.
export const postsSortSchema = sortSchema(POST_SORT_FIELDS).catch(POST_DEFAULT_SORT);

export const postFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(POST_TITLE_MIN_LENGTH, { error: POST_VALIDATION_KEYS.TITLE_MIN })
    .max(POST_TITLE_MAX_LENGTH, { error: POST_VALIDATION_KEYS.TITLE_MAX })
    .regex(SLUGGABLE_PATTERN, { error: POST_VALIDATION_KEYS.TITLE_LETTERS }),
  body: z.string().trim().max(POST_BODY_MAX_LENGTH, { error: POST_VALIDATION_KEYS.BODY_MAX }),
  status: postStatusSchema,
  cover: postCoverSchema.pick({ key: true, url: true }).nullable(),
  coverAlt: z
    .string()
    .trim()
    .max(POST_COVER_ALT_MAX_LENGTH, { error: POST_VALIDATION_KEYS.COVER_ALT_MAX }),
  categories: z
    .array(categorySummarySchema.pick({ id: true, name: true }))
    .max(POST_CATEGORIES_MAX),
});
