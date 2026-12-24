import {
  AUTH_OTP_EXPIRES_IN_SECONDS,
  AUTH_OTP_LENGTH,
} from '../../lib/better-auth/better-auth.constants.js';

export const JSON_BODY_LIMIT = '1mb';
export const AUTH_CACHE_PREFIX = 'better-auth:';
export const JSON_CONTENT_TYPE_PATTERN = /^application\/(?:[\w.+-]+\+)?json(?:\s*;|$)/i;

export const AUTH_OPENAPI_TAG = 'Auth';

// better-auth names its models `User`, `Session`, `Account` and `Verification`,
// which are the first names this API would pick for its own. Prefixing keeps
// the merge from ever depending on which document was generated first.
export const AUTH_OPENAPI_SCHEMA_PREFIX = 'Auth';
export const AUTH_OPENAPI_SCHEMA_REF = '#/components/schemas/';

export const IDENTITY_CODE_PREFIX = 'confirm-identity:';
export const EMAIL_CHANGE_CODE_PREFIX = 'confirm-new-email:';
export const CODE_ATTEMPTS_SEPARATOR = ':';
export const CODE_UPPER_BOUND = 10 ** AUTH_OTP_LENGTH;
export const CODE_EXPIRES_IN_MS = AUTH_OTP_EXPIRES_IN_SECONDS * 1000;

// better-auth's own prefix for the tokens behind reset links; it does not export it.
export const RESET_PASSWORD_PREFIX = 'reset-password:';

// Each of these routes checks a secret for a session that is already open, where better-auth's
// lockout for failed sign-ins does not count.
export const IDENTITY_THROTTLE = { limit: 5, ttl: 60_000 } as const;
