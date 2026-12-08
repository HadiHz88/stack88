import { z } from 'zod';

import {
  USER_IMAGE_CONTENT_TYPES,
  USER_IMAGE_KEY_MAX_LENGTH,
  USER_IMAGE_MAX_BYTES,
} from './user-image.constants.js';

export const userImageContentTypeSchema = z.enum(USER_IMAGE_CONTENT_TYPES);

export const userImageUploadRequestSchema = z.object({
  contentType: userImageContentTypeSchema,
  contentLength: z.int().min(1).max(USER_IMAGE_MAX_BYTES),
});

export const userImageUploadSchema = z.object({
  key: z.string().min(1).max(USER_IMAGE_KEY_MAX_LENGTH),
  url: z.url(),
  method: z.literal('PUT'),
  headers: z.record(z.string(), z.string()),
  expiresAt: z.iso.datetime(),
});

export const userImageUpdateSchema = z.object({
  key: z.string().min(1).max(USER_IMAGE_KEY_MAX_LENGTH),
});
