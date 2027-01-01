import type { ImageContentType } from '@project-manager/schemas';

export const IMAGE_EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
} as const satisfies Record<ImageContentType, string>;

export const IMAGE_FILE_NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:png|jpg|webp|gif)$/;

export const IMAGE_UPLOAD_EXPIRES_IN = '10m';

// Far past the signed upload's expiry, so a file still waiting to be saved is safe.
export const IMAGE_UNUSED_AFTER_MS = 24 * 60 * 60 * 1000;

// Every upload gets a new file name, so a URL never changes content and browsers may keep it.
export const IMAGE_CACHE_CONTROL = 'private, max-age=31536000, immutable';

// One page of a list loads up to 100 images at once, which alone would spend the default limit of
// 100 requests a minute.
export const IMAGE_THROTTLE = { limit: 1_000, ttl: 60_000 } as const;
