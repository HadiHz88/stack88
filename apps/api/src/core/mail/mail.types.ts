import type { ReactNode } from 'react';

import type { Locale } from '@stack88/i18n';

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

export type MailLayoutText = {
  appName: string;
  footer: string;
};

export type MailLayoutProps = {
  locale: Locale;
  preview: string;
  text: MailLayoutText;
  children: ReactNode;
};

export type LinkEmailProps = {
  locale: Locale;
  url: string;
  layout: MailLayoutText;
  text: {
    greeting: string;
    body: string;
    action: string;
    linkFallback: string;
    notice: string;
  };
};

export type CodeEmailProps = {
  locale: Locale;
  code: string;
  layout: MailLayoutText;
  text: {
    greeting: string;
    body: string;
    expiry: string;
  };
};
