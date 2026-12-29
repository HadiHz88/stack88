import type { AuthMessageKey } from './auth.types';

export const AUTH_NAME_MIN_LENGTH = 2;
export const AUTH_PASSWORD_MIN_LENGTH = 8;
export const AUTH_HTTP_TOO_MANY_REQUESTS = 429;
export const AUTH_HTTP_SERVER_ERROR_MIN = 500;

// better-auth answers in English, so its codes are translated here. These are the ones password
// sign-in and sign-up can return.
export const AUTH_ERROR_KEYS = {
  INVALID_EMAIL_OR_PASSWORD: 'errors.invalidCredentials',
  INVALID_EMAIL: 'validation.email',
  USER_ALREADY_EXISTS: 'errors.emailTaken',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'errors.emailTaken',
  PASSWORD_TOO_SHORT: 'validation.passwordMin',
  PASSWORD_TOO_LONG: 'errors.passwordTooLong',
  PASSWORD_COMPROMISED: 'errors.passwordBreached',
  BANNED_USER: 'errors.banned',
  // The app has no screen for the emailed code, so it points to the web.
  EMAIL_NOT_VERIFIED: 'mobileApp.confirmEmailOnWeb',
} as const satisfies Record<string, AuthMessageKey>;

export const AUTH_VALIDATION_KEYS = [
  'validation.email',
  'validation.passwordRequired',
  'validation.passwordMin',
  'validation.nameMin',
] as const;
