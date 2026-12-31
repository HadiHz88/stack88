export const IDENTITY_FACTORS = ['password', 'email-code'] as const;

export const IDENTITY_PASSWORD_MAX_LENGTH = 128;
export const IDENTITY_TWO_FACTOR_CODE_MAX_LENGTH = 64;

export const EMAILED_CODE_PATTERN = /^\d{6}$/;
