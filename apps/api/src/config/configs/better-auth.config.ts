import { registerAs, type ConfigType } from '@nestjs/config';

import {
  defaultPasskeyRpId,
  httpOrigins,
  originMatchesRpId,
  socialProvidersCredentials,
} from '../auth-env.utils.js';
import { apiDocsEnabled, env, isProduction } from '../env.js';

const passkeyRpId =
  env.AUTH_PASSKEY_RP_ID ?? defaultPasskeyRpId(env.TRUSTED_ORIGINS, env.API_PUBLIC_URL);

export const betterAuthConfig = registerAs('betterAuth', () => ({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.API_PUBLIC_URL,
  trustedOrigins: env.TRUSTED_ORIGINS,
  methods: env.AUTH_METHODS,
  emailVerification: env.AUTH_EMAIL_VERIFICATION,
  socialProviders: socialProvidersCredentials(env),
  passkey: {
    rpID: passkeyRpId,
    origins: httpOrigins(env.TRUSTED_ORIGINS).filter((origin) =>
      originMatchesRpId(origin, passkeyRpId),
    ),
  },
  // The plugin that describes auth routes for /docs also mounts a public
  // schema endpoint, so it follows the exact same flag as /docs.
  describeRoutes: apiDocsEnabled,
  // Asks an outside service, so development and tests stay offline.
  refuseBreachedPasswords: isProduction,
}));

export type BetterAuthConfig = ConfigType<typeof betterAuthConfig>;
