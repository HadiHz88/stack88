import type { AuthMethod } from '@stack88/schemas';

export const AUTH_BASE_PATH = '/api/auth';
export const AUTH_APP_NAME = 'stack88';

export const AUTH_OTP_LENGTH = 6;
export const AUTH_OTP_EXPIRES_IN_MINUTES = 10;
export const AUTH_OTP_EXPIRES_IN_SECONDS = AUTH_OTP_EXPIRES_IN_MINUTES * 60;
export const AUTH_OTP_ALLOWED_ATTEMPTS = 5;
export const AUTH_MAGIC_LINK_EXPIRES_IN_MINUTES = 10;
export const AUTH_MAGIC_LINK_EXPIRES_IN_SECONDS = AUTH_MAGIC_LINK_EXPIRES_IN_MINUTES * 60;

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
  'magic-link': ['/sign-in/magic-link', '/magic-link/verify'],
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

// Better Auth validates proxy entries as IP/CIDR only; expand NodeAdapter keywords.
export const PROXY_KEYWORDS: Record<string, readonly string[]> = {
  loopback: ['127.0.0.1/8', '::1/128'],
  linklocal: ['169.254.0.0/16', 'fe80::/10'],
  uniquelocal: ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', 'fc00::/7'],
};
