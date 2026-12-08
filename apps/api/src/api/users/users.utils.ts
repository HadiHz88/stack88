import { USER_IMAGE_FILE_NAME_PATTERN, USER_IMAGE_KEY_PREFIX } from './users.constants.js';

export function toIsoString(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) {
    throw new TypeError(`Invalid date value: ${String(value)}`);
  }

  return date.toISOString();
}

export function userImageKey(userId: string, fileName: string): string {
  return `${USER_IMAGE_KEY_PREFIX}/${userId}/${fileName}`;
}

export function userImageUrl(baseUrl: string, userId: string, fileName: string): string {
  return new URL(`/v1/users/${userId}/image/${fileName}`, baseUrl).href;
}

// The file name when `key` is an image key in this user's folder; null for anyone else's.
export function userImageFileName(userId: string, key: string): string | null {
  const prefix = userImageKey(userId, '');

  if (!key.startsWith(prefix)) {
    return null;
  }

  const fileName = key.slice(prefix.length);

  return USER_IMAGE_FILE_NAME_PATTERN.test(fileName) ? fileName : null;
}

// The storage key behind an image URL this API issued; null for any other image, such as an
// OAuth provider's, which is not ours to delete.
export function storedUserImageKey(
  baseUrl: string,
  userId: string,
  image: string | null | undefined,
): string | null {
  const prefix = userImageUrl(baseUrl, userId, '');

  if (!image?.startsWith(prefix)) {
    return null;
  }

  const fileName = image.slice(prefix.length);

  return USER_IMAGE_FILE_NAME_PATTERN.test(fileName) ? userImageKey(userId, fileName) : null;
}
