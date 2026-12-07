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
