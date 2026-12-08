import type { AuthMethod, EmailVerificationMode } from '@stack88/schemas';

export type AuthEnv = {
  NODE_ENV: string;
  BETTER_AUTH_URL: string;
  TRUSTED_ORIGINS: readonly string[];
  EMAIL_PROVIDER: string;
  AUTH_METHODS: readonly AuthMethod[];
  AUTH_EMAIL_VERIFICATION: EmailVerificationMode;
  AUTH_PASSKEY_RP_ID?: string | undefined;
};

export type AuthEnvIssue = {
  path: 'AUTH_METHODS' | 'EMAIL_PROVIDER' | 'AUTH_PASSKEY_RP_ID';
  message: string;
};
