import { z } from 'zod';

import { categorySummarySchema } from './category.schema.js';
import {
  imageKeySchema,
  imageUploadRequestSchema,
  imageUploadSchema,
} from './image-upload.schema.js';
import { pageQuerySchema, pageSchema, sortSchema } from './page.schema.js';
import {
  POST_BODY_MAX_LENGTH,
  POST_CATEGORIES_MAX,
  POST_COVER_ALT_MAX_LENGTH,
  POST_COVER_MAX_BYTES,
  POST_DEFAULT_SORT,
  POST_DRAFT,
  POST_SORT_FIELDS,
  POST_STATUSES,
  POST_TITLE_MAX_LENGTH,
  POST_TITLE_MIN_LENGTH,
} from './post.constants.js';
import { SLUGGABLE_PATTERN } from './slug.constants.js';
import { userSchema } from './user.schema.js';

export const postStatusSchema = z.enum(POST_STATUSES);

export const postAuthorSchema = userSchema.pick({ id: true, name: true, image: true });

// An empty `alt` says the image is decorative, which is what `alt=""` means in HTML. It is required
// so that a client has to decide.
export const postCoverInputSchema = z.object({
  key: imageKeySchema,
  alt: z.string().trim().max(POST_COVER_ALT_MAX_LENGTH),
});

export const postCoverSchema = postCoverInputSchema.extend({ url: z.url() });

export const postCoverUploadRequestSchema = imageUploadRequestSchema(POST_COVER_MAX_BYTES);

// `publicUrl` is where the cover is read once the file is sent, for a preview before saving.
export const postCoverUploadSchema = imageUploadSchema.extend({ publicUrl: z.url() });

export const postSummarySchema = z.object({
  id: z.uuid(),
  title: z.string().min(POST_TITLE_MIN_LENGTH).max(POST_TITLE_MAX_LENGTH),
  slug: z.string().min(1),
  status: postStatusSchema,
  // Set only on a draft that waits for its time.
  publishAt: z.iso.datetime().nullable(),
  cover: postCoverSchema.nullable(),
  author: postAuthorSchema,
  categories: z.array(categorySummarySchema),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const postSchema = postSummarySchema.extend({
  body: z.string().max(POST_BODY_MAX_LENGTH),
});

export const postListQuerySchema = pageQuerySchema.extend({
  sort: sortSchema(POST_SORT_FIELDS).default(POST_DEFAULT_SORT),
  category: z.string().min(1).optional(),
});

export const myPostListQuerySchema = postListQuerySchema.extend({
  status: postStatusSchema.optional(),
});

export const postPageSchema = pageSchema(postSummarySchema);

export const postParamsSchema = z.object({ id: z.uuid() });

export const postSlugParamsSchema = z.object({ slug: z.string().min(1) });

const postInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(POST_TITLE_MIN_LENGTH)
    .max(POST_TITLE_MAX_LENGTH)
    .regex(SLUGGABLE_PATTERN),
  body: z.string().trim().max(POST_BODY_MAX_LENGTH),
  status: postStatusSchema,
  publishAt: z.iso.datetime().nullable(),
  cover: postCoverInputSchema.nullable(),
  categoryIds: z.array(z.uuid()).max(POST_CATEGORIES_MAX),
});

export const createPostSchema = postInputSchema.extend({
  body: postInputSchema.shape.body.default(''),
  status: postInputSchema.shape.status.default(POST_DRAFT),
  publishAt: postInputSchema.shape.publishAt.optional(),
  cover: postInputSchema.shape.cover.optional(),
  categoryIds: postInputSchema.shape.categoryIds.default([]),
});

// Built from the fields without defaults: Zod fills a default even under `.partial()`, so an
// update from createPostSchema would reset every field the client left out.
export const updatePostSchema = postInputSchema.partial();
