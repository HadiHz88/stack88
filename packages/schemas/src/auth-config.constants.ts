export const AUTH_METHODS = [
  'password',
  'email-code',
  'magic-link',
  'passkey',
  'two-factor',
] as const;

export const DEFAULT_AUTH_METHODS = [
  'password',
  'email-code',
  'passkey',
  'two-factor',
] as const satisfies readonly (typeof AUTH_METHODS)[number][];

// Each one is on when the API has its keys.
export const SOCIAL_PROVIDERS = ['google', 'apple', 'github'] as const;

export const EMAIL_VERIFICATION_MODES = ['off', 'optional', 'required'] as const;

export const DEFAULT_EMAIL_VERIFICATION =
  'optional' satisfies (typeof EMAIL_VERIFICATION_MODES)[number];

// How a pending two-step challenge reaches the apps outside better-auth's own cookie: the headers
// carry it for the desktop app, whose webview drops the API's cookies, and the error is the
// `?error=` on the page a magic link, or a social provider, comes back to.
export const TWO_FACTOR_CHALLENGE = {
  RESPONSE_HEADER: 'set-two-factor-challenge',
  REQUEST_HEADER: 'x-two-factor-challenge',
  REDIRECT_ERROR: 'two_factor_required',
} as const;
