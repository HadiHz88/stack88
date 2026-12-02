import { registerAs, type ConfigType } from '@nestjs/config';

import { env, isProduction } from '../env.js';

export const betterAuthConfig = registerAs('betterAuth', () => ({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: env.TRUSTED_ORIGINS,
  trustedProxies: env.TRUSTED_PROXIES,
  // The plugin that describes auth routes for /docs also mounts a public
  // schema endpoint, so it follows the exact same flag as /docs.
  describeRoutes: env.API_DOCS ?? !isProduction,
}));

export type BetterAuthConfig = ConfigType<typeof betterAuthConfig>;
