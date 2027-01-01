import type { z } from 'zod';

import type {
  imageContentTypeSchema,
  imageUploadRequestSchema,
  imageUploadSchema,
} from './image-upload.schema.js';

export type ImageContentType = z.infer<typeof imageContentTypeSchema>;
export type ImageUploadRequest = z.infer<ReturnType<typeof imageUploadRequestSchema>>;
export type ImageUpload = z.infer<typeof imageUploadSchema>;
