import type { SecondaryStorage } from 'better-auth';

import type { DrizzleDb } from '../../database/database.types.js';

type AuthMailActionInput = {
  to: string;
  name: string;
  url: string;
  locale?: string;
};

export type AuthMailSender = {
  sendResetPassword(input: AuthMailActionInput): Promise<void>;
  sendVerificationEmail(input: AuthMailActionInput): Promise<void>;
};

export type BetterAuthFactoryOptions = {
  describeRoutes: boolean;
  db: DrizzleDb;
  secondaryStorage?: SecondaryStorage;
  mail?: AuthMailSender;
  secret: string;
  baseURL: string;
  trustedOrigins: readonly string[];
  trustedProxies?: readonly string[];
};
