export const AUTH_PASSWORD_MIN_LENGTH = 8;
export const AUTH_NAME_MIN_LENGTH = 2;
export const AUTH_HTTP_SERVER_ERROR_MIN = 500;
export const AUTH_FETCH_ERROR_TEXT = 'Fetch Error';
export const ADMIN_ROLE = 'admin';
export const DEFAULT_USER_ROLE = 'user';
export const ADMIN_USERS_LIMIT = 50;

// Any base works: a target is rejected unless it resolves back to it.
export const AUTH_SAME_ORIGIN_BASE = 'http://redirect.invalid';

export const AUTH_HOME_REDIRECT = {
  pathname: '/',
  search: {},
} as const;

export const AUTH_QUERY_KEYS = {
  SESSION: ['auth', 'session'] as const,
  SESSIONS: ['auth', 'sessions'] as const,
  ADMIN_USERS: ['auth', 'admin', 'users'] as const,
} as const;

export const AUTH_SESSION_STALE_TIME_MS = 5 * 60 * 1000;

export const AUTH_VALIDATION_KEYS = [
  'validation.email',
  'validation.passwordRequired',
  'validation.passwordMin',
  'validation.nameMin',
] as const;
