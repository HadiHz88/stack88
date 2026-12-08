import type { OneTimeCodePurpose, OneTimeCodeTemplateKey } from './mail.types.js';

export const DEFAULT_MAIL_FROM = 'noreply@localhost';
export const RESEND_TIMEOUT = '10s';

export const ONE_TIME_CODE_TEMPLATES = {
  'sign-in': 'signIn',
  'email-verification': 'emailVerification',
  'forget-password': 'forgetPassword',
  'change-email': 'changeEmail',
  'two-factor': 'twoFactor',
} as const satisfies Record<OneTimeCodePurpose, OneTimeCodeTemplateKey>;
