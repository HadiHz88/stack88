import KeyvRedis from '@keyv/redis';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import type { Cache } from 'cache-manager';

import { INCREMENT_WITH_TTL_SCRIPT } from './cache.constants.js';

// Plain Redis commands on the cache's connection, for callers that need more than get and set:
// better-auth's session store and rate limiter. Only usable when `isRedisEnabled`.
@Injectable()
export class CacheKvService {
  private readonly redis: KeyvRedis<unknown> | undefined;

  constructor(@Inject(CACHE_MANAGER) cache: Cache) {
    const store: unknown = cache.stores[0]?.store;
    this.redis = store instanceof KeyvRedis ? store : undefined;
  }

  get isRedisEnabled(): boolean {
    return this.redis !== undefined;
  }

  private client() {
    if (!this.redis) {
      throw new Error('CacheKvService needs CACHE_PROVIDER=redis');
    }
    return this.redis.getClient();
  }

  async ping(): Promise<void> {
    const client = await this.client();
    await client.ping();
  }

  async get(key: string): Promise<string | null> {
    const client = await this.client();
    return (await client.get(key)) ?? null;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const client = await this.client();
    await client.set(key, value, ttlSeconds === undefined ? undefined : { EX: ttlSeconds });
  }

  async delete(key: string): Promise<void> {
    const client = await this.client();
    await client.del(key);
  }

  async getAndDelete(key: string): Promise<string | null> {
    const client = await this.client();
    return (await client.getDel(key)) ?? null;
  }

  async increment(key: string, ttlSeconds: number): Promise<number> {
    const client = await this.client();
    const count = await client.eval(INCREMENT_WITH_TTL_SCRIPT, {
      keys: [key],
      arguments: [String(ttlSeconds)],
    });
    return Number(count);
  }
}
