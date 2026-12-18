import type { UserImageContentType } from '@stack88/schemas';

export const USER_IMAGE_KEY_PREFIX = 'avatars';

export const USER_IMAGE_EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
} as const satisfies Record<UserImageContentType, string>;

export const USER_IMAGE_FILE_NAME_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:png|jpg|webp|gif)$/;

export const USER_IMAGE_UPLOAD_EXPIRES_IN = '10m';

// Every upload gets a new file name, so a URL never changes content and browsers may keep it.
export const USER_IMAGE_CACHE_CONTROL = 'private, max-age=31536000, immutable';

// One page of the admin user list loads up to 100 avatars at once, which alone would spend the
// default limit of 100 requests a minute.
export const USER_IMAGE_THROTTLE = { limit: 1_000, ttl: 60_000 } as const;
