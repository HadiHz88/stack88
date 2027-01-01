// No SVG: it can carry script, and the API serves these files from its own origin.
export const IMAGE_CONTENT_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;

export const IMAGE_KEY_MAX_LENGTH = 200;
