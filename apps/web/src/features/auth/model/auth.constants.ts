import type { AuthMessageKey } from './auth.types';

export const AUTH_PASSWORD_MIN_LENGTH = 8;
export const AUTH_NAME_MIN_LENGTH = 2;
export const AUTH_HTTP_SERVER_ERROR_MIN = 500;
export const AUTH_HTTP_TOO_MANY_REQUESTS = 429;
export const AUTH_FETCH_ERROR_TEXT = 'Fetch Error';
export const ADMIN_ROLE = 'admin';
export const DEFAULT_USER_ROLE = 'user';
export const ADMIN_USERS_DEFAULT_SORT = '-createdAt';

export const ADMIN_USERS_EMAIL_MARKER = '@';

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

export const ADMIN_CONFIRMATION_COPY = {
  ban: {
    title: 'admin.confirm.banTitle',
    body: 'admin.confirm.banBody',
    confirm: 'admin.confirm.banConfirm',
    tone: 'danger',
  },
  makeAdmin: {
    title: 'admin.confirm.makeAdminTitle',
    body: 'admin.confirm.makeAdminBody',
    confirm: 'admin.confirm.makeAdminConfirm',
    tone: 'default',
  },
  removeAdmin: {
    title: 'admin.confirm.removeAdminTitle',
    body: 'admin.confirm.removeAdminBody',
    confirm: 'admin.confirm.removeAdminConfirm',
    tone: 'danger',
  },
} as const;

export const AUTH_SESSION_STALE_TIME_MS = 5 * 60 * 1000;

export const AUTH_VALIDATION_KEYS = [
  'validation.email',
  'validation.passwordRequired',
  'validation.passwordMin',
  'validation.nameMin',
  'validation.invalid',
] as const satisfies readonly AuthMessageKey[];

export const AUTH_ERROR_KEYS = {
  INVALID_EMAIL_OR_PASSWORD: 'errors.invalidCredentials',
  INVALID_PASSWORD: 'errors.invalidPassword',
  INVALID_EMAIL: 'validation.email',
  USER_ALREADY_EXISTS: 'errors.emailTaken',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'errors.emailTaken',
  PASSWORD_TOO_SHORT: 'validation.passwordMin',
  PASSWORD_TOO_LONG: 'errors.passwordTooLong',
  INVALID_TOKEN: 'errors.invalidToken',
  BANNED_USER: 'errors.banned',
} as const satisfies Record<string, AuthMessageKey>;

export const SIGN_UP_ERROR_FIELDS = {
  INVALID_EMAIL: 'email',
  USER_ALREADY_EXISTS: 'email',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'email',
  PASSWORD_TOO_SHORT: 'password',
  PASSWORD_TOO_LONG: 'password',
} as const;

export const RESET_PASSWORD_ERROR_FIELDS = {
  PASSWORD_TOO_SHORT: 'newPassword',
  PASSWORD_TOO_LONG: 'newPassword',
} as const;

export const CHANGE_PASSWORD_ERROR_FIELDS = {
  INVALID_PASSWORD: 'currentPassword',
  PASSWORD_TOO_SHORT: 'newPassword',
  PASSWORD_TOO_LONG: 'newPassword',
} as const;
