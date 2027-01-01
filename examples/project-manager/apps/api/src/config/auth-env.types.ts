import type { AuthMethod, EmailVerificationMode } from '@project-manager/schemas';

type SocialProviderEnv = {
  AUTH_GOOGLE_CLIENT_ID?: string | undefined;
  AUTH_GOOGLE_CLIENT_SECRET?: string | undefined;
  AUTH_APPLE_CLIENT_ID?: string | undefined;
  AUTH_APPLE_TEAM_ID?: string | undefined;
  AUTH_APPLE_KEY_ID?: string | undefined;
  AUTH_APPLE_PRIVATE_KEY?: string | undefined;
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

// Apple hands out a signing key instead of a secret.
type AppleCredentials = {
  clientId: string;
  teamId: string;
  keyId: string;
  privateKey: string;
};

export type SocialProvidersCredentials = {
  google?: SocialProviderCredentials;
  apple?: AppleCredentials;
  github?: SocialProviderCredentials;
};

export type AuthEnvIssue = {
  path: 'AUTH_METHODS' | 'EMAIL_PROVIDER' | 'AUTH_PASSKEY_RP_ID' | keyof SocialProviderEnv;
  message: string;
};
