import type { SecondaryStorage } from 'better-auth';

import type { AuthMethod, EmailVerificationMode } from '@stack88/schemas';

import type { DrizzleDb } from '../../database/database.types.js';

type OneTimeCodePurpose =
  'sign-in' | 'email-verification' | 'forget-password' | 'change-email' | 'two-factor';

type ResetPasswordMailInput = {
  to: string;
  name: string;
  url: string;
  expiresInMinutes: number;
  locale?: string;
};

type OneTimeCodeMailInput = {
  to: string;
  code: string;
  purpose: OneTimeCodePurpose;
  expiresInMinutes: number;
  locale?: string;
};

type MagicLinkMailInput = {
  to: string;
  url: string;
  expiresInMinutes: number;
  locale?: string;
};

type AuthMailSender = {
  sendResetPassword(input: ResetPasswordMailInput): Promise<void>;
  sendOneTimeCode(input: OneTimeCodeMailInput): Promise<void>;
  sendMagicLink(input: MagicLinkMailInput): Promise<void>;
};

type PasskeyFactoryOptions = {
  rpID: string;
  origins: readonly string[];
};

export type RequestLike = {
  request?: Request | undefined;
  headers?: Headers | undefined;
};

export type BetterAuthFactoryOptions = {
  describeRoutes: boolean;
  db: DrizzleDb;
  secondaryStorage?: SecondaryStorage;
  mail?: AuthMailSender;
  runInBackground?: (task: Promise<unknown>) => void;
  secret: string;
  baseURL: string;
  trustedOrigins: readonly string[];
  methods: readonly AuthMethod[];
  emailVerification: EmailVerificationMode;
  passkey: PasskeyFactoryOptions;
};
