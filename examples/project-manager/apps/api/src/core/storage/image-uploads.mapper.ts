import type { StorageSignedUpload } from '@nestjs/storage';

import { imageUploadSchema, type ImageUpload } from '@project-manager/schemas';

export function toImageUpload(key: string, upload: StorageSignedUpload): ImageUpload {
  return imageUploadSchema.parse({
    key,
    url: upload.url,
    method: upload.method,
    headers: upload.headers,
    expiresAt: upload.expiresAt.toISOString(),
  });
}
