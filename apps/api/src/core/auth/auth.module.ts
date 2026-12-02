import type { IncomingMessage } from 'node:http';
import KeyvRedis from '@keyv/redis';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { getDrizzleToken } from '@nestjs/drizzle';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import type { SecondaryStorage } from 'better-auth';
import type { Cache } from 'cache-manager';

import { betterAuthConfig } from '../../config/configs/better-auth.config.js';
import { cacheConfig } from '../../config/configs/cache.config.js';
import { STORAGE_SIGNED_PATH } from '../../config/configs/storage.config.js';
import type { DrizzleDb } from '../../database/drizzle.factory.js';
import { createAuth } from '../../lib/better-auth/better-auth.factory.js';
import { MailComposer } from '../mail/mail.composer.js';

const JSON_BODY_LIMIT = '1mb';
const AUTH_CACHE_PREFIX = 'better-auth:';
const JSON_CONTENT_TYPE = /^application\/(?:[\w.+-]+\+)?json(?:\s*;|$)/i;
const SIGNED_UPLOAD_PREFIX = `/${STORAGE_SIGNED_PATH}`;

// Skip JSON body parsing on local signed uploads so receiveSignedUpload() gets an unconsumed stream.
function isJsonRequest(req: IncomingMessage & { originalUrl?: string }): boolean {
  const path = (req.originalUrl ?? req.url ?? '').split('?')[0] ?? '';
  if (path === SIGNED_UPLOAD_PREFIX || path.startsWith(`${SIGNED_UPLOAD_PREFIX}/`)) {
    return false;
  }

  const contentType = req.headers['content-type'];
  return typeof contentType === 'string' && JSON_CONTENT_TYPE.test(contentType);
}

function createCacheSecondaryStorage(cache: Cache): SecondaryStorage {
  const prefixed = (key: string) => `${AUTH_CACHE_PREFIX}${key}`;
  const store = cache.stores[0]?.store;

  if (store instanceof KeyvRedis) {
    return {
      async get(key) {
        const client = await store.getClient();
        return (await client.get(prefixed(key))) ?? null;
      },
      async set(key, value, ttl) {
        const client = await store.getClient();
        const target = prefixed(key);
        if (ttl !== undefined) {
          await client.set(target, value, { EX: ttl });
        } else {
          await client.set(target, value);
        }
      },
      async delete(key) {
        const client = await store.getClient();
        await client.del(prefixed(key));
      },
      async getAndDelete(key) {
        const client = await store.getClient();
        return (await client.getDel(prefixed(key))) ?? null;
      },
      async increment(key, ttl) {
        const client = await store.getClient();
        const target = prefixed(key);
        const count = await client.incr(target);
        if (count === 1 && ttl !== undefined) {
          await client.expire(target, ttl);
        }
        return count;
      },
    };
  }

  return {
    async get(key) {
      return (await cache.get<string>(prefixed(key))) ?? null;
    },
    async set(key, value, ttl) {
      // Pass 0 instead of undefined so cache-manager does not apply its default 60s TTL.
      await cache.set(prefixed(key), value, ttl !== undefined ? ttl * 1000 : 0);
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
      const existing = await cache.get<{ count: number; expiresAt?: number }>(target);
      const now = Date.now();
      const count = (existing?.count ?? 0) + 1;
      const expiresAt = existing?.expiresAt ?? (ttl !== undefined ? now + ttl * 1000 : undefined);
      const remainingMs = expiresAt !== undefined ? Math.max(expiresAt - now, 1) : 0;
      await cache.set(target, { count, expiresAt }, remainingMs);
      return count;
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
          trustedProxies: config.trustedProxies,
          describeRoutes: config.describeRoutes,
        }),
        disableTrustedOriginsCors: true,
        bodyParser: {
          json: { limit: JSON_BODY_LIMIT, type: isJsonRequest },
          urlencoded: { enabled: false },
        },
      }),
    }),
  ],
  exports: [AuthModule],
})
export class AppAuthModule {}
