import { Logger } from '@nestjs/common';
import type { ThrottlerStorage } from '@nestjs/throttler';
import { z } from 'zod';

import { describeError, type RedisConnection } from './redis.connection.js';

const BLOCKED_SUFFIX = 'blocked';

const INCREMENT_SCRIPT = `
local ttl = tonumber(ARGV[1])
local limit = tonumber(ARGV[2])
local blockDuration = tonumber(ARGV[3])
local hits = redis.call('INCR', KEYS[1])
local toExpire = redis.call('PTTL', KEYS[1])
if toExpire < 0 then
  redis.call('PEXPIRE', KEYS[1], ttl)
  toExpire = ttl
end
local toUnblock = redis.call('PTTL', KEYS[2])
if toUnblock > 0 then
  return { hits, toExpire, 1, toUnblock }
end
if hits > limit then
  if blockDuration > 0 then
    redis.call('SET', KEYS[2], 1, 'PX', blockDuration)
    redis.call('PEXPIRE', KEYS[1], blockDuration)
    return { hits, blockDuration, 1, blockDuration }
  end
  return { hits, toExpire, 1, toExpire }
end
return { hits, toExpire, 0, 0 }
`;

const replySchema = z.tuple([z.number(), z.number(), z.number(), z.number()]);

type ThrottlerStorageRecord = Awaited<ReturnType<ThrottlerStorage['increment']>>;

export class RedisThrottlerStorage implements ThrottlerStorage {
  private readonly logger = new Logger(RedisThrottlerStorage.name);

  constructor(
    private readonly redis: RedisConnection,
    private readonly fallback: ThrottlerStorage,
  ) {}

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    const { client } = this.redis;

    if (!client?.isReady) {
      return this.fallback.increment(key, ttl, limit, blockDuration, throttlerName);
    }

    try {
      const hitsKey = `throttle:${throttlerName}:${key}`;
      const reply = await client.eval(INCREMENT_SCRIPT, {
        keys: [hitsKey, `${hitsKey}:${BLOCKED_SUFFIX}`],
        arguments: [String(ttl), String(limit), String(blockDuration)],
      });
      const [totalHits, toExpire, blocked, toUnblock] = replySchema.parse(reply);

      return {
        totalHits,
        timeToExpire: Math.ceil(toExpire / 1000),
        isBlocked: blocked === 1,
        timeToBlockExpire: Math.ceil(toUnblock / 1000),
      };
    } catch (error: unknown) {
      this.logger.debug(`Redis throttle counter failed: ${describeError(error)}`);
      return this.fallback.increment(key, ttl, limit, blockDuration, throttlerName);
    }
  }
}
