export type ResetPasswordMailInput = {
  to: string;
  name: string;
  url: string;
  locale?: string;
};

export type OneTimeCodePurpose =
  'sign-in' | 'email-verification' | 'forget-password' | 'change-email' | 'two-factor';

export type OneTimeCodeMailInput = {
  to: string;
  code: string;
  purpose: OneTimeCodePurpose;
  expiresInMinutes: number;
  locale?: string;
};

export type OneTimeCodeTemplateKey =
  'signIn' | 'emailVerification' | 'forgetPassword' | 'changeEmail' | 'twoFactor';

export type MagicLinkMailInput = {
  to: string;
  url: string;
  expiresInMinutes: number;
  locale?: string;
};
