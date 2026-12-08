import { registerAs, type ConfigType } from '@nestjs/config';

import { defaultPasskeyRpId, originMatchesRpId, webOrigins } from '../auth-env.utils.js';
import { env, isProduction } from '../env.js';

const passkeyRpId =
  env.AUTH_PASSKEY_RP_ID ?? defaultPasskeyRpId(env.TRUSTED_ORIGINS, env.BETTER_AUTH_URL);

export const betterAuthConfig = registerAs('betterAuth', () => ({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: env.TRUSTED_ORIGINS,
  trustedProxies: env.TRUSTED_PROXIES,
  methods: env.AUTH_METHODS,
  emailVerification: env.AUTH_EMAIL_VERIFICATION,
  passkey: {
    rpID: passkeyRpId,
    origins: webOrigins(env.TRUSTED_ORIGINS).filter((origin) =>
      originMatchesRpId(origin, passkeyRpId),
    ),
  },
  // The plugin that describes auth routes for /docs also mounts a public
  // schema endpoint, so it follows the exact same flag as /docs.
  describeRoutes: env.API_DOCS ?? !isProduction,
}));

export type BetterAuthConfig = ConfigType<typeof betterAuthConfig>;
