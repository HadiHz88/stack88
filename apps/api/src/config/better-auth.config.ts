import { registerAs } from '@nestjs/config';

import { env, isProduction } from './env.js';

export const betterAuthConfig = registerAs('betterAuth', () => ({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: [env.WEB_URL],
  // The plugin that describes the auth routes for /docs also mounts a public
  // endpoint serving that description. /docs is not served in production, so
  // neither is registered there.
  describeRoutes: !isProduction,
}));
