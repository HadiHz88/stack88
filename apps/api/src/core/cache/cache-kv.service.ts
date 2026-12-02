import KeyvRedis from '@keyv/redis';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import type { Cache } from 'cache-manager';

import { cacheConfig, type CacheConfig } from '../../config/configs/cache.config.js';
import { CACHE_MS_PER_SECOND } from './cache.constants.js';
import type { CacheCounterEntry } from './cache.types.js';

@Injectable()
export class CacheKvService {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    @Inject(cacheConfig.KEY) private readonly config: CacheConfig,
  ) {}

  get isRedisEnabled(): boolean {
    return this.config.provider === 'redis';
  }

  private getRedisStore(): KeyvRedis<unknown> | undefined {
    const store: unknown = this.cache.stores[0]?.store;
    return store instanceof KeyvRedis ? store : undefined;
  }

  async get(key: string): Promise<string | null> {
    const redis = this.getRedisStore();
    if (redis) {
      const client = await redis.getClient();
      return (await client.get(key)) ?? null;
    }

    return (await this.cache.get<string>(key)) ?? null;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const redis = this.getRedisStore();
    if (redis) {
      const client = await redis.getClient();
      if (ttlSeconds !== undefined) {
        await client.set(key, value, { EX: ttlSeconds });
      } else {
        await client.set(key, value);
      }
      return;
    }

    // Pass 0 instead of undefined so cache-manager does not apply its default 60s TTL.
    await this.cache.set(
      key,
      value,
      ttlSeconds !== undefined ? ttlSeconds * CACHE_MS_PER_SECOND : 0,
    );
  }

  async delete(key: string): Promise<void> {
    const redis = this.getRedisStore();
    if (redis) {
      const client = await redis.getClient();
      await client.del(key);
      return;
    }

    await this.cache.del(key);
  }

  async getAndDelete(key: string): Promise<string | null> {
    const redis = this.getRedisStore();
    if (redis) {
      const client = await redis.getClient();
      return (await client.getDel(key)) ?? null;
    }

    const value = (await this.cache.get<string>(key)) ?? null;
    if (value !== null) {
      await this.cache.del(key);
    }
    return value;
  }

  async increment(key: string, ttlSeconds?: number): Promise<number> {
    const redis = this.getRedisStore();
    if (redis) {
      const client = await redis.getClient();
      const count = await client.incr(key);
      if (count === 1 && ttlSeconds !== undefined) {
        await client.expire(key, ttlSeconds);
      }
      return count;
    }

    const existing = await this.cache.get<CacheCounterEntry>(key);
    const now = Date.now();
    const count = (existing?.count ?? 0) + 1;
    const expiresAt =
      existing?.expiresAt ??
      (ttlSeconds !== undefined ? now + ttlSeconds * CACHE_MS_PER_SECOND : undefined);
    const remainingMs = expiresAt !== undefined ? Math.max(expiresAt - now, 1) : 0;
    await this.cache.set(key, { count, expiresAt }, remainingMs);
    return count;
  }
}
