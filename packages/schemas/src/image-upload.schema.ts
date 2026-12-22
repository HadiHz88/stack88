import { z } from 'zod';

import { IMAGE_CONTENT_TYPES, IMAGE_KEY_MAX_LENGTH } from './image-upload.constants.js';

export const imageContentTypeSchema = z.enum(IMAGE_CONTENT_TYPES);

export const imageKeySchema = z.string().min(1).max(IMAGE_KEY_MAX_LENGTH);

export function imageUploadRequestSchema(maxBytes: number) {
  return z.object({
    contentType: imageContentTypeSchema,
    contentLength: z.int().min(1).max(maxBytes),
  });
}

export const imageUploadSchema = z.object({
  key: imageKeySchema,
  url: z.url(),
  method: z.literal('PUT'),
  headers: z.record(z.string(), z.string()),
  expiresAt: z.iso.datetime(),
});
