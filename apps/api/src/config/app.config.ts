import { registerAs } from '@nestjs/config';

import { env, isProduction } from './env.js';

export const appConfig = registerAs('app', () => ({
  nodeEnv: env.NODE_ENV,
  port: env.PORT,
  webUrl: env.WEB_URL,
  isProduction,
}));
