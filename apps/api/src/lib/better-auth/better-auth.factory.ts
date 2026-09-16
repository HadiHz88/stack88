import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { openAPI } from 'better-auth/plugins';

import type { CacheService } from '../../core/cache/cache.service.js';
import type { DrizzleDb } from '../../database/drizzle.factory.js';
import * as schema from '../../database/schema/index.js';

export const AUTH_BASE_PATH = '/api/auth';

// Everything better-auth caches shares one prefix, so its keys are told apart
// from the rest of the cache at a glance and can be dropped as a group.
const CACHE_PREFIX = 'better-auth::';

export type BetterAuthFactoryOptions = {
  describeRoutes: boolean;
  db: DrizzleDb;
  cache: CacheService;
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
    secondaryStorage: {
      get: (key) => options.cache.get(`${CACHE_PREFIX}${key}`),
      set: (key, value, ttl) => options.cache.set(`${CACHE_PREFIX}${key}`, value, ttl),
      delete: (key) => options.cache.delete(`${CACHE_PREFIX}${key}`),
      getAndDelete: (key) => options.cache.getAndDelete(`${CACHE_PREFIX}${key}`),
      increment: (key, ttl) => options.cache.increment(`${CACHE_PREFIX}${key}`, ttl),
    },
    // better-auth stops writing sessions and verifications to Postgres as soon
    // as a secondary storage exists — it even drops `verifications` from the
    // generated schema. Keeping both rows makes the cache a cache: losing it
    // costs a database read, not everyone's session and every pending reset.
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
    // Only for the schema this hands to /docs. Its Scalar page is off: one
    // OpenAPI surface is the point, and a second one would load from a CDN.
    plugins: options.describeRoutes ? [openAPI({ disableDefaultReference: true })] : [],
  } as const satisfies BetterAuthOptions;

  return betterAuth(config);
}

export type Auth = ReturnType<typeof createAuth>;
