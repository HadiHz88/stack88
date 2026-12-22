import { POST_DRAFT, POST_PUBLISHED } from '@stack88/schemas';

export const POSTS_QUERY_KEYS = {
  LIST: ['posts', 'list'] as const,
  POST: ['posts', 'post'] as const,
  CATEGORY_SEARCH: ['posts', 'category-search'] as const,
} as const;

export const POST_COVER_UPLOAD_MUTATION_KEY = ['posts', 'cover-upload'] as const;

export const POSTS_SCOPE_PUBLISHED = 'published';
export const POSTS_SCOPE_MINE = 'mine';
export const POSTS_SCOPES = [POSTS_SCOPE_PUBLISHED, POSTS_SCOPE_MINE] as const;

export const POST_SCHEDULED = 'scheduled';
export const POST_FORM_STATUSES = [POST_DRAFT, POST_SCHEDULED, POST_PUBLISHED] as const;

export const POST_BODY_ROWS = 14;
export const POST_ROW_CATEGORIES = 2;
export const CATEGORY_SEARCH_DEBOUNCE_MS = 250;

export const POST_VALIDATION_KEYS = {
  TITLE_MIN: 'form.titleMin',
  TITLE_MAX: 'form.titleMax',
  TITLE_LETTERS: 'form.titleLetters',
  BODY_MAX: 'form.bodyMax',
  PUBLISH_AT_REQUIRED: 'form.publishAtRequired',
  PUBLISH_AT_PAST: 'form.publishAtPast',
  COVER_ALT_MAX: 'form.cover.altMax',
} as const;
