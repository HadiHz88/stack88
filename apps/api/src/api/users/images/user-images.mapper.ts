import type { StorageSignedUpload } from '@nestjs/storage';

import { userImageUploadSchema, type UserImageUpload } from '@stack88/schemas';

export function toUserImageUpload(key: string, upload: StorageSignedUpload): UserImageUpload {
  return userImageUploadSchema.parse({
    key,
    url: upload.url,
    method: upload.method,
    headers: upload.headers,
    expiresAt: upload.expiresAt.toISOString(),
  });
}
