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

export const EMAIL_VERIFICATION_MODES = ['off', 'optional', 'required'] as const;

export const DEFAULT_EMAIL_VERIFICATION =
  'optional' satisfies (typeof EMAIL_VERIFICATION_MODES)[number];

// `?error=` on the page a magic link comes back to when the account needs its second step.
export const MAGIC_LINK_TWO_FACTOR_ERROR = 'two_factor_required';

// Carry a pending two-step challenge for the desktop app, whose webview drops the API's cookies.
export const TWO_FACTOR_CHALLENGE_RESPONSE_HEADER = 'set-two-factor-challenge';
export const TWO_FACTOR_CHALLENGE_REQUEST_HEADER = 'x-two-factor-challenge';
