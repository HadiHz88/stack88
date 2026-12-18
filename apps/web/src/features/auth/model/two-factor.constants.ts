import type { TwoFactorEnableStep, TwoFactorMethod } from './auth.types';

export const TWO_FACTOR_METHODS = [
  'totp',
  'otp',
  'backup',
] as const satisfies readonly TwoFactorMethod[];

export const TWO_FACTOR_METHOD_SUBTITLES = {
  totp: 'twoFactor.totpSubtitle',
  otp: 'twoFactor.otpSubtitle',
  backup: 'twoFactor.backupSubtitle',
} as const satisfies Record<TwoFactorMethod, string>;

export const TWO_FACTOR_METHOD_SWITCHES = {
  totp: 'twoFactor.useTotp',
  otp: 'twoFactor.useOtp',
  backup: 'twoFactor.useBackup',
} as const satisfies Record<TwoFactorMethod, string>;

export const TWO_FACTOR_ENABLE_STEP_COPY = {
  password: { title: 'account.twoFactor.passwordTitle', body: 'account.twoFactor.passwordBody' },
  scan: { title: 'account.twoFactor.scanTitle', body: 'account.twoFactor.scanBody' },
  backupCodes: { title: 'account.twoFactor.backupTitle', body: 'account.twoFactor.backupBody' },
} as const satisfies Record<TwoFactorEnableStep, { title: string; body: string }>;

export const TOTP_SECRET_GROUP = /.{1,4}/g;

// Not a better-auth code: the client raises it when the API answers with emailed codes only.
export const TOTP_UNAVAILABLE_CODE = 'TOTP_UNAVAILABLE';
