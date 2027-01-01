import type { SocialProvider } from '@project-manager/schemas';

import type { AuthMessageKey, SignInPrimaryMethod } from './auth.types';
import { TOTP_UNAVAILABLE_CODE } from './two-factor.constants';

export const AUTH_PASSWORD_MIN_LENGTH = 8;
export const AUTH_NAME_MIN_LENGTH = 2;
export const AUTH_CODE_LENGTH = 6;
export const AUTH_CODE_PATTERN = /^\d{6}$/;
export const AUTH_PASSKEY_NAME_MAX_LENGTH = 64;
export const AUTH_QR_QUIET_ZONE = 4;
export const AUTH_HTTP_SERVER_ERROR_MIN = 500;
export const AUTH_HTTP_TOO_MANY_REQUESTS = 429;
export const AUTH_FETCH_ERROR_TEXT = 'Fetch Error';

// Any base works: a target is rejected unless it resolves back to it.
export const AUTH_SAME_ORIGIN_BASE = 'http://redirect.invalid';

export const SIGN_IN_PRIMARY_METHODS = [
  'password',
  'email-code',
  'magic-link',
] as const satisfies readonly SignInPrimaryMethod[];

// Where a magic link that has expired or was already used lands, with `?error=`.
export const MAGIC_LINK_ERROR_PATH = '/sign-in/link';

export const RESET_PASSWORD_PATH = '/reset-password';

export const SOCIAL_ERROR_PATH = '/sign-in';

export const SOCIAL_PROVIDER_NAMES = {
  google: 'Google',
  apple: 'Apple',
  github: 'GitHub',
} as const satisfies Record<SocialProvider, string>;

// What the providers answer when the person changes their mind there: nothing went wrong. The second
// is Apple's.
export const SOCIAL_CANCELLED_ERRORS: readonly string[] = [
  'access_denied',
  'user_cancelled_authorize',
];

export const SOCIAL_ERROR_KEYS = {
  account_not_linked: 'errors.accountNotLinked',
  provider_email_not_verified: 'errors.providerEmailNotVerified',
  BANNED_USER: 'errors.banned',
} as const satisfies Record<string, AuthMessageKey>;

// better-auth's name for the password among a person's accounts.
export const CREDENTIAL_PROVIDER_ID = 'credential';

export const AUTH_HOME_REDIRECT = {
  pathname: '/',
  search: {},
} as const;

export const AUTH_QUERY_KEYS = {
  SESSION: ['auth', 'session'] as const,
  SESSIONS: ['auth', 'sessions'] as const,
  PASSKEYS: ['auth', 'passkeys'] as const,
  ACCOUNTS: ['auth', 'accounts'] as const,
  CONFIG: ['auth', 'config'] as const,
} as const;

export const AUTH_SESSION_STALE_TIME_MS = 5 * 60 * 1000;

export const AUTH_VALIDATION_KEYS = [
  'validation.email',
  'validation.passwordRequired',
  'validation.passwordMin',
  'validation.nameMin',
  'validation.code',
  'validation.codeRequired',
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
  PASSWORD_COMPROMISED: 'errors.passwordBreached',
  INVALID_TOKEN: 'errors.invalidToken',
  BANNED_USER: 'errors.banned',
  EMAIL_NOT_VERIFIED: 'errors.emailNotVerified',
  INVALID_OTP: 'errors.invalidCode',
  INVALID_CODE: 'errors.invalidCode',
  INVALID_BACKUP_CODE: 'errors.invalidCode',
  OTP_EXPIRED: 'errors.codeExpired',
  OTP_HAS_EXPIRED: 'errors.codeExpired',
  TOO_MANY_ATTEMPTS: 'errors.tooManyAttempts',
  TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE: 'errors.tooManyAttempts',
  ACCOUNT_TEMPORARILY_LOCKED: 'errors.accountLocked',
  INVALID_TWO_FACTOR_COOKIE: 'errors.twoFactorExpired',
  AUTHENTICATION_FAILED: 'errors.passkeyFailed',
  PASSKEY_NOT_FOUND: 'errors.passkeyFailed',
  FAILED_TO_VERIFY_REGISTRATION: 'errors.passkeyFailed',
  PREVIOUSLY_REGISTERED: 'errors.passkeyExists',
  [TOTP_UNAVAILABLE_CODE]: 'errors.totpUnavailable',
} as const satisfies Record<string, AuthMessageKey>;

export const SIGN_UP_ERROR_FIELDS = {
  INVALID_EMAIL: 'email',
  USER_ALREADY_EXISTS: 'email',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'email',
  PASSWORD_TOO_SHORT: 'password',
  PASSWORD_TOO_LONG: 'password',
  PASSWORD_COMPROMISED: 'password',
} as const;

export const RESET_PASSWORD_ERROR_FIELDS = {
  PASSWORD_TOO_SHORT: 'newPassword',
  PASSWORD_TOO_LONG: 'newPassword',
  PASSWORD_COMPROMISED: 'newPassword',
} as const;

// The browser reports these when the person dismisses its passkey prompt: nothing went wrong.
export const PASSKEY_CANCELLED_CODES = ['AUTH_CANCELLED', 'REGISTRATION_CANCELLED'] as const;

export const CODE_ERROR_FIELDS = {
  INVALID_OTP: 'code',
  INVALID_CODE: 'code',
  INVALID_BACKUP_CODE: 'code',
  OTP_EXPIRED: 'code',
  OTP_HAS_EXPIRED: 'code',
} as const;

export const PASSWORD_CONFIRM_ERROR_FIELDS = {
  INVALID_PASSWORD: 'password',
} as const;

export const CHANGE_PASSWORD_ERROR_FIELDS = {
  INVALID_PASSWORD: 'currentPassword',
  PASSWORD_TOO_SHORT: 'newPassword',
  PASSWORD_TOO_LONG: 'newPassword',
  PASSWORD_COMPROMISED: 'newPassword',
} as const;
