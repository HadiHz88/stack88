import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { expo } from '@better-auth/expo';
import type { BetterAuthOptions } from 'better-auth';
import { admin, bearer, openAPI } from 'better-auth/plugins';

import * as schema from '../../database/schema/index.js';
import { AUTH_APP_NAME, AUTH_BASE_PATH } from './better-auth.constants.js';
import type { AuthMailSender, BetterAuthFactoryOptions } from './better-auth.types.js';
import { expandTrustedProxies } from './better-auth.utils.js';

function buildEmailAuthOptions(mail?: AuthMailSender) {
  return {
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      ...(mail
        ? {
            sendResetPassword: async (
              { user, url }: { user: { email: string; name: string }; url: string },
              request?: Request,
            ) => {
              await mail.sendResetPassword({
                to: user.email,
                name: user.name,
                url,
                locale: request?.headers.get('accept-language') ?? undefined,
              });
            },
          }
        : {}),
    },
    ...(mail
      ? {
          emailVerification: {
            sendOnSignUp: false,
            sendVerificationEmail: async (
              { user, url }: { user: { email: string; name: string }; url: string },
              request?: Request,
            ) => {
              await mail.sendVerificationEmail({
                to: user.email,
                name: user.name,
                url,
                locale: request?.headers.get('accept-language') ?? undefined,
              });
            },
          },
        }
      : {}),
  };
}

export function buildBetterAuthOptions(options: BetterAuthFactoryOptions) {
  const trustedProxies = expandTrustedProxies(options.trustedProxies);

  return {
    appName: AUTH_APP_NAME,
    basePath: AUTH_BASE_PATH,
    secret: options.secret,
    baseURL: options.baseURL,
    trustedOrigins: [...options.trustedOrigins],
    database: drizzleAdapter(options.db, {
      provider: 'pg',
      usePlural: true,
      schema,
    }),
    ...buildEmailAuthOptions(options.mail),
    ...(options.secondaryStorage ? { secondaryStorage: options.secondaryStorage } : {}),
    // Keep Postgres as the source of truth even when Redis secondary storage is
    // enabled, so losing the cache costs one database read rather than signing
    // everyone out or voiding pending verifications.
    session: {
      storeSessionInDatabase: true,
    },
    verification: {
      storeInDatabase: true,
    },
    // Keeps `userSchema.id` a `z.uuid()` for every app parsing this user.
    advanced: {
      database: {
        generateId: 'uuid',
      },
      ...(trustedProxies.length > 0 ? { ipAddress: { trustedProxies } } : {}),
    },
    plugins: [
      admin(),
      // The desktop webview cannot keep cross-site cookies, so it authenticates with a token.
      bearer(),
      expo(),
      // Only for the schema handed to /docs; its Scalar page stays off.
      ...(options.describeRoutes ? [openAPI({ disableDefaultReference: true })] : []),
    ],
  } as const satisfies BetterAuthOptions;
}
