import { ERROR_CODES } from '@project-manager/schemas';

export const EMAILED_CODE_LENGTH = 6;

export const IDENTITY_FORM_DEFAULTS = {
  password: '',
  code: '',
  twoFactorCode: '',
} as const;

export const IDENTITY_VALIDATION_KEYS = {
  EMAIL: 'identity.validation.email',
  PASSWORD: 'identity.validation.password',
  CODE: 'identity.validation.code',
  TWO_FACTOR_CODE: 'identity.validation.twoFactorCode',
} as const;

export const IDENTITY_ERROR_FIELDS = {
  [ERROR_CODES.INVALID_PASSWORD]: 'password',
  [ERROR_CODES.INVALID_CODE]: 'code',
  [ERROR_CODES.INVALID_TWO_FACTOR_CODE]: 'twoFactorCode',
  [ERROR_CODES.EMAIL_UNCHANGED]: 'newEmail',
} as const;
