import type { StorageSignedUpload } from '@nestjs/storage';

import type { UserImageUpload } from '@stack88/schemas';

export function toUserImageUpload(key: string, upload: StorageSignedUpload): UserImageUpload {
  return {
    key,
    url: upload.url,
    method: upload.method,
    headers: upload.headers,
    expiresAt: upload.expiresAt.toISOString(),
  };
}
