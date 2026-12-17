import { registerAs, type ConfigType } from '@nestjs/config';

import { env } from '../env.js';

export const authMethodsConfig = registerAs('authMethods', () => ({
  methods: env.AUTH_METHODS,
  emailVerification: env.AUTH_EMAIL_VERIFICATION,
}));

export type AuthMethodsConfig = ConfigType<typeof authMethodsConfig>;
