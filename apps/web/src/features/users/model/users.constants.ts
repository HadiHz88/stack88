import { USER_IMAGE_CONTENT_TYPES, USER_IMAGE_MAX_BYTES } from '@stack88/schemas';

export const USERS_QUERY_KEYS = {
  ME: ['users', 'me'] as const,
} as const;

export const USER_IMAGE_ACCEPT = USER_IMAGE_CONTENT_TYPES.join(',');

export const USER_IMAGE_MAX_MEGABYTES = USER_IMAGE_MAX_BYTES / (1024 * 1024);
