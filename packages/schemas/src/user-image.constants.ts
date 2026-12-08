// No SVG: it can carry script, and the API serves these files from its own origin.
export const USER_IMAGE_CONTENT_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
] as const;

export const USER_IMAGE_MAX_BYTES = 2 * 1024 * 1024;

export const USER_IMAGE_KEY_MAX_LENGTH = 200;
