import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { getDrizzleToken } from '@nestjs/drizzle';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import type { SecondaryStorage } from 'better-auth';
import type { Cache } from 'cache-manager';

import { betterAuthConfig } from '../../config/configs/better-auth.config.js';
import { cacheConfig } from '../../config/configs/cache.config.js';
import type { DrizzleDb } from '../../database/drizzle.factory.js';
import { createAuth } from '../../lib/better-auth/better-auth.factory.js';
import { MailComposer } from '../mail/mail.composer.js';

const JSON_BODY_LIMIT = '1mb';
const AUTH_CACHE_PREFIX = 'better-auth:';

function createCacheSecondaryStorage(cache: Cache): SecondaryStorage {
  const prefixed = (key: string) => `${AUTH_CACHE_PREFIX}${key}`;

  return {
    async get(key) {
      return (await cache.get<string>(prefixed(key))) ?? null;
    },
    async set(key, value, ttl) {
      await cache.set(prefixed(key), value, ttl !== undefined ? ttl * 1000 : undefined);
    },
    async delete(key) {
      await cache.del(prefixed(key));
    },
    async getAndDelete(key) {
      const target = prefixed(key);
      const value = (await cache.get<string>(target)) ?? null;
      if (value !== null) {
        await cache.del(target);
      }
      return value;
    },
    async increment(key, ttl) {
      const target = prefixed(key);
      const current = (await cache.get<number>(target)) ?? 0;
      const next = current + 1;
      await cache.set(target, next, ttl !== undefined ? ttl * 1000 : undefined);
      return next;
    },
  };
}

@Module({
  imports: [
    AuthModule.forRootAsync({
      imports: [ConfigModule.forFeature(betterAuthConfig), ConfigModule.forFeature(cacheConfig)],
      inject: [
        getDrizzleToken(),
        CACHE_MANAGER,
        MailComposer,
        betterAuthConfig.KEY,
        cacheConfig.KEY,
      ],
      useFactory: (
        db: DrizzleDb,
        cache: Cache,
        mail: MailComposer,
        config: ConfigType<typeof betterAuthConfig>,
        cacheSlice: ConfigType<typeof cacheConfig>,
      ) => ({
        auth: createAuth({
          db,
          secondaryStorage:
            cacheSlice.provider === 'redis' ? createCacheSecondaryStorage(cache) : undefined,
          mail,
          secret: config.secret,
          baseURL: config.baseURL,
          trustedOrigins: config.trustedOrigins,
          describeRoutes: config.describeRoutes,
        }),
        disableTrustedOriginsCors: true,
        bodyParser: { json: { limit: JSON_BODY_LIMIT } },
      }),
    }),
  ],
  exports: [AuthModule],
})
export class AppAuthModule {}
