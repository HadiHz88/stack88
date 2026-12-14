import { registerAs, type ConfigType } from '@nestjs/config';

import { env, isProduction } from '../env.js';

export const appConfig = registerAs('app', () => ({
  nodeEnv: env.NODE_ENV,
  port: env.PORT,
  publicUrl: env.API_PUBLIC_URL,
  trustedOrigins: env.TRUSTED_ORIGINS,
  trustedProxies: env.TRUSTED_PROXIES,
  isProduction,
  docs: env.API_DOCS ?? !isProduction,
}));

export type AppConfig = ConfigType<typeof appConfig>;
