import KeyvRedis, { createKeyv } from '@keyv/redis';
import type { OnModuleDestroy } from '@nestjs/common';
import type { Keyv } from 'keyv';

import { CacheService } from '../../core/cache/cache.service.js';

export type KeyvRedisOptions = {
  url: string;
};

export class KeyvRedisCacheService extends CacheService implements OnModuleDestroy {
  private readonly keyv: Keyv;

  private readonly store: KeyvRedis<unknown>;

  constructor(options: KeyvRedisOptions) {
    super();

    // `createKeyv` is the one construction that clears both key prefixes: Keyv's
    // own, and the namespace it otherwise pushes onto the store. Keys have to
    // reach Redis verbatim, or `increment` — which goes to the client directly —
    // would count in a different keyspace than everything else reads.
    this.keyv = createKeyv(options.url);
    this.store = this.keyv.store as KeyvRedis<unknown>;
  }

  async get<T>(key: string): Promise<T | undefined> {
    return (await this.keyv.get<T>(key)) ?? undefined;
  }

  async set<T>(key: string, value: T, ttlInSeconds?: number): Promise<void> {
    await this.keyv.set(key, value, ttlInSeconds === undefined ? undefined : ttlInSeconds * 1000);
  }

  async delete(key: string): Promise<void> {
    await this.keyv.delete(key);
  }

  // Not atomic: Keyv owns the value encoding, and Redis' GETDEL would hand back
  // the envelope rather than the value. Two callers racing for the same
  // single-use key can therefore both be served it.
  async getAndDelete<T>(key: string): Promise<T | undefined> {
    const value = await this.get<T>(key);

    if (value !== undefined) {
      await this.delete(key);
    }

    return value;
  }

  // Counters are plain integers written by Redis itself, never by Keyv, so this
  // one operation can stay atomic across instances — the whole point of a
  // counter shared by several API processes.
  async increment(key: string, ttlInSeconds: number): Promise<number> {
    const count = await this.store.client.incr(key);

    if (count === 1) {
      await this.store.client.expire(key, ttlInSeconds);
    }

    return count;
  }

  async onModuleDestroy(): Promise<void> {
    await this.keyv.disconnect();
  }
}
