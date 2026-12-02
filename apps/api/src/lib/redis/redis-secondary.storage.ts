import type { SecondaryStorage } from 'better-auth';

import type { RedisConnection } from './redis.connection.js';

const KEY_PREFIX = 'better-auth:';

export function createRedisSecondaryStorage(redis: RedisConnection): SecondaryStorage | undefined {
  if (!redis.client) {
    return undefined;
  }

  const client = redis.client;
  const prefixed = (key: string) => `${KEY_PREFIX}${key}`;

  return {
    async get(key) {
      if (!client.isReady) return null;
      return client.get(prefixed(key));
    },
    async set(key, value, ttl) {
      if (!client.isReady) return;
      const target = prefixed(key);
      if (ttl !== undefined) {
        await client.set(target, value, { EX: ttl });
      } else {
        await client.set(target, value);
      }
    },
    async delete(key) {
      if (!client.isReady) return;
      await client.del(prefixed(key));
    },
    async getAndDelete(key) {
      if (!client.isReady) return null;
      return client.getDel(prefixed(key));
    },
    async increment(key, ttl) {
      if (!client.isReady) return 1;
      const target = prefixed(key);
      const count = await client.incr(target);
      if (count === 1 && ttl !== undefined) {
        await client.expire(target, ttl);
      }
      return count;
    },
  };
}
