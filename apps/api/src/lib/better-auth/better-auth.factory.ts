import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { betterAuth, type BetterAuthOptions, type SecondaryStorage } from 'better-auth';
import { openAPI } from 'better-auth/plugins';

import type { DrizzleDb } from '../../database/drizzle.factory.js';
import * as schema from '../../database/schema/index.js';

export const AUTH_BASE_PATH = '/api/auth';

export type BetterAuthFactoryOptions = {
  describeRoutes: boolean;
  db: DrizzleDb;
  secondaryStorage?: SecondaryStorage;
  secret: string;
  baseURL: string;
  trustedOrigins: string[];
};

export function createAuth(options: BetterAuthFactoryOptions) {
  const config = {
    appName: 'monostack-kit',
    basePath: AUTH_BASE_PATH,
    secret: options.secret,
    baseURL: options.baseURL,
    trustedOrigins: options.trustedOrigins,
    database: drizzleAdapter(options.db, {
      provider: 'pg',
      usePlural: true,
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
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
    },
    // Only for the schema handed to /docs; its Scalar page stays off.
    plugins: options.describeRoutes ? [openAPI({ disableDefaultReference: true })] : [],
  } as const satisfies BetterAuthOptions;

  return betterAuth(config);
}

export type Auth = ReturnType<typeof createAuth>;
