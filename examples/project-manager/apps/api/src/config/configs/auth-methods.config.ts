import { registerAs, type ConfigType } from '@nestjs/config';

import { SOCIAL_PROVIDERS } from '@project-manager/schemas';

import { socialProvidersCredentials } from '../auth-env.utils.js';
import { env } from '../env.js';

export const authMethodsConfig = registerAs('authMethods', () => ({
  methods: env.AUTH_METHODS,
  // Names only: the secrets stay in the better-auth slice, which no domain reads.
  socialProviders: SOCIAL_PROVIDERS.filter(
    (provider) => provider in socialProvidersCredentials(env),
  ),
  emailVerification: env.AUTH_EMAIL_VERIFICATION,
}));

export type AuthMethodsConfig = ConfigType<typeof authMethodsConfig>;
