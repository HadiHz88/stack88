import type { z } from 'zod';

import type {
  userImageContentTypeSchema,
  userImageUpdateSchema,
  userImageUploadRequestSchema,
  userImageUploadSchema,
} from './user-image.schema.js';

export type UserImageContentType = z.infer<typeof userImageContentTypeSchema>;
export type UserImageUploadRequest = z.infer<typeof userImageUploadRequestSchema>;
export type UserImageUpload = z.infer<typeof userImageUploadSchema>;
export type UserImageUpdate = z.infer<typeof userImageUpdateSchema>;
