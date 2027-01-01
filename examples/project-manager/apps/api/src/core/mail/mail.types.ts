import type { ReactNode } from 'react';
import type { z } from 'zod';

import type { Locale } from '@project-manager/i18n';

import type { queuedMailSchema } from './mail-outbox.schema.js';

export type QueuedMail = z.infer<typeof queuedMailSchema>;

export type ResetPasswordMailInput = {
  to: string;
  name: string;
  url: string;
  expiresInMinutes: number;
  locale?: string;
};

export type OneTimeCodePurpose =
  'sign-in' | 'email-verification' | 'forget-password' | 'change-email' | 'confirm-identity';

export type OneTimeCodeMailInput = {
  to: string;
  code: string;
  purpose: OneTimeCodePurpose;
  expiresInMinutes: number;
  locale?: string;
};

export type OneTimeCodeTemplateKey =
  'signIn' | 'emailVerification' | 'forgetPassword' | 'changeEmail' | 'confirmIdentity';

export type MagicLinkMailInput = {
  to: string;
  url: string;
  expiresInMinutes: number;
  locale?: string;
};

export type AccountNoticeMailInput = {
  to: string;
  notice: 'emailChanged' | 'accountDeleted';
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

export type NoticeEmailProps = {
  locale: Locale;
  layout: MailLayoutText;
  text: {
    greeting: string;
    body: string;
    notice: string;
  };
};
