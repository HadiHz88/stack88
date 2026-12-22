export const POST_TITLE_MIN_LENGTH = 1;
export const POST_TITLE_MAX_LENGTH = 120;
export const POST_BODY_MAX_LENGTH = 20_000;
export const POST_CATEGORIES_MAX = 5;
export const POST_COVER_MAX_BYTES = 5 * 1024 * 1024;
export const POST_COVER_ALT_MAX_LENGTH = 250;

export const POST_DRAFT = 'draft';
export const POST_PUBLISHED = 'published';
export const POST_STATUSES = [POST_DRAFT, POST_PUBLISHED] as const;

export const POST_SORT_FIELDS = ['title', 'createdAt'] as const;
export const POST_DEFAULT_SORT = '-createdAt';
