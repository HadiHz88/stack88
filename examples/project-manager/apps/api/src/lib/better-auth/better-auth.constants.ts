import type { AuthMethod } from '@project-manager/schemas';

export const AUTH_BASE_PATH = '/api/auth';
export const AUTH_APP_NAME = 'project-manager';

export const AUTH_OTP_LENGTH = 6;
export const AUTH_OTP_EXPIRES_IN_MINUTES = 10;
export const AUTH_OTP_EXPIRES_IN_SECONDS = AUTH_OTP_EXPIRES_IN_MINUTES * 60;
export const AUTH_OTP_ALLOWED_ATTEMPTS = 5;
export const AUTH_RESET_PASSWORD_EXPIRES_IN_MINUTES = 60;
export const AUTH_RESET_PASSWORD_EXPIRES_IN_SECONDS = AUTH_RESET_PASSWORD_EXPIRES_IN_MINUTES * 60;
export const AUTH_MAGIC_LINK_EXPIRES_IN_MINUTES = 10;
export const AUTH_MAGIC_LINK_EXPIRES_IN_SECONDS = AUTH_MAGIC_LINK_EXPIRES_IN_MINUTES * 60;

export const AUTH_MAGIC_LINK_VERIFY_PATH = '/magic-link/verify';
export const AUTH_VERIFY_EMAIL_PATH = '/email-otp/verify-email';
export const AUTH_TWO_FACTOR_PATH_PREFIX = '/two-factor/';

// The routes that open a session for whoever holds the inbox. Confirming an address is one of them
// (`autoSignInAfterVerification`). A new sign-in route by email belongs here too, or it skips
// two-step verification.
export const AUTH_INBOX_SIGN_IN_PATHS = [
  '/sign-in/email-otp',
  AUTH_MAGIC_LINK_VERIFY_PATH,
  AUTH_VERIFY_EMAIL_PATH,
] as const;

// The routes that open a session for a Google, Apple or GitHub account: the provider's redirect back, and
// the ID token a native app would send. A new sign-in through another service belongs here too.
export const AUTH_SOCIAL_CALLBACK_PATH = '/callback/:id';
export const AUTH_SOCIAL_SIGN_IN_PATHS = ['/sign-in/social', AUTH_SOCIAL_CALLBACK_PATH] as const;

// The `?error=` when the provider has not confirmed the address of someone new.
export const AUTH_UNVERIFIED_SOCIAL_EMAIL_ERROR = 'provider_email_not_verified';

// Who Apple's client secrets are for, and where it posts its answer to the callback from.
export const AUTH_APPLE_ORIGIN = 'https://appleid.apple.com';
export const AUTH_APPLE_SECRET_EXPIRES_IN_SECONDS = 5 * 60;

// Every route that sets a password. A new one belongs here too, or it accepts a breached password.
export const AUTH_NEW_PASSWORD_PATHS = [
  '/sign-up/email',
  '/change-password',
  '/reset-password',
  '/email-otp/reset-password',
] as const;
export const AUTH_BREACHED_PASSWORD_ERROR = 'PASSWORD_COMPROMISED';
export const AUTH_BREACHED_PASSWORD_TIMEOUT_MS = 2000;

// better-auth's own name for the cookie that carries a pending challenge; it does not export it.
export const AUTH_TWO_FACTOR_COOKIE_NAME = 'two_factor';

// What a disabled method takes away. Plugins stay mounted so the schema never changes with
// AUTH_METHODS. Turning two-factor off only stops new enrolments: people who set it up keep
// being challenged until they remove it, rather than silently losing that protection.
export const AUTH_METHOD_PATHS = {
  password: [
    '/sign-in/email',
    '/sign-up/email',
    '/request-password-reset',
    '/reset-password',
    '/email-otp/request-password-reset',
    '/email-otp/reset-password',
    '/forget-password/email-otp',
  ],
  'email-code': ['/sign-in/email-otp'],
  'magic-link': ['/sign-in/magic-link', AUTH_MAGIC_LINK_VERIFY_PATH],
  passkey: [
    '/passkey/generate-register-options',
    '/passkey/verify-registration',
    '/passkey/generate-authenticate-options',
    '/passkey/verify-authentication',
  ],
  'two-factor': ['/two-factor/enable'],
} as const satisfies Record<AuthMethod, readonly string[]>;

// The users module owns the user record, so better-auth's own route for changing it stays closed.
export const AUTH_UPDATE_USER_PATH = '/update-user';

// The only header Better Auth reads a client IP from. Better Auth sees headers, never the socket,
// and on its own believes a single-value X-Forwarded-For a client wrote itself; core/auth sets this
// header from the NodeAdapter's req.ip, which applies TRUSTED_PROXIES.
export const AUTH_CLIENT_IP_HEADER = 'x-auth-client-ip';
