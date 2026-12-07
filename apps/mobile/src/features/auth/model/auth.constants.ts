export const AUTH_NAME_MIN_LENGTH = 2;
export const AUTH_PASSWORD_MIN_LENGTH = 8;
export const EMAIL_NOT_VERIFIED_CODE = 'EMAIL_NOT_VERIFIED';

export const AUTH_VALIDATION_KEYS = [
  'validation.email',
  'validation.passwordRequired',
  'validation.passwordMin',
  'validation.nameMin',
] as const;
