import type { AuthMethod, EmailVerificationMode, SocialProvider } from '@stack88/schemas';

type SocialProviderEnv = {
  AUTH_GOOGLE_CLIENT_ID?: string | undefined;
  AUTH_GOOGLE_CLIENT_SECRET?: string | undefined;
  AUTH_GITHUB_CLIENT_ID?: string | undefined;
  AUTH_GITHUB_CLIENT_SECRET?: string | undefined;
};

export type AuthEnv = SocialProviderEnv & {
  NODE_ENV: string;
  API_PUBLIC_URL: string;
  TRUSTED_ORIGINS: readonly string[];
  EMAIL_PROVIDER: string;
  AUTH_METHODS: readonly AuthMethod[];
  AUTH_EMAIL_VERIFICATION: EmailVerificationMode;
  AUTH_PASSKEY_RP_ID?: string | undefined;
};

type SocialProviderCredentials = {
  clientId: string;
  clientSecret: string;
};

export type SocialProvidersCredentials = Partial<Record<SocialProvider, SocialProviderCredentials>>;

export type AuthEnvIssue = {
  path: 'AUTH_METHODS' | 'EMAIL_PROVIDER' | 'AUTH_PASSKEY_RP_ID' | keyof SocialProviderEnv;
  message: string;
};
