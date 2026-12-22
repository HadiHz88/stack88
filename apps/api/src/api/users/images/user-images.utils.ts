import { USER_IMAGE_FILE_NAME_PATTERN, USER_IMAGE_KEY_PREFIX } from './user-images.constants.js';
import { userImageParamsSchema } from './user-images.schema.js';
import type { UserImageParams } from './user-images.types.js';

export function userImageKey(userId: string, fileName: string): string {
  return `${USER_IMAGE_KEY_PREFIX}/${userId}/${fileName}`;
}

function userImagePath(userId: string, fileName: string): string {
  return `/v1/users/${userId}/image/${fileName}`;
}

export function userImageUrl(baseUrl: string, userId: string, fileName: string): string {
  return new URL(userImagePath(userId, fileName), baseUrl).href;
}

// Compares the path alone: URLs saved before API_PUBLIC_URL changed still point at their file.
export function isUserImageUrl(
  image: string | null | undefined,
  { userId, fileName }: UserImageParams,
): boolean {
  return image?.endsWith(userImagePath(userId, fileName)) ?? false;
}

// Null for a key this API did not pick.
export function parseUserImageKey(key: string): UserImageParams | null {
  const [prefix, userId, fileName, ...rest] = key.split('/');
  const params = userImageParamsSchema.safeParse({ userId, fileName });

  return prefix === USER_IMAGE_KEY_PREFIX && rest.length === 0 && params.success
    ? params.data
    : null;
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
