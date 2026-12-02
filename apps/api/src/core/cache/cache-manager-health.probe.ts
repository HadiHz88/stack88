import KeyvRedis from '@keyv/redis';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, type OnApplicationShutdown } from '@nestjs/common';
import type { Cache } from 'cache-manager';

import { cacheConfig, type CacheConfig } from '../../config/configs/cache.config.js';
import { CacheHealthProbe } from './cache-health.probe.js';
import { CACHE_HEALTH_PROBE_KEY } from './cache.constants.js';

@Injectable()
export class CacheManagerHealthProbe extends CacheHealthProbe implements OnApplicationShutdown {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    @Inject(cacheConfig.KEY) private readonly config: CacheConfig,
  ) {
    super();
  }

  get isRedisConfigured(): boolean {
    return this.config.provider === 'redis' && Boolean(this.config.redis.url);
  }

  async ping(): Promise<void> {
    if (!this.isRedisConfigured) {
      return;
    }

    const store: unknown = this.cache.stores[0]?.store;
    if (store instanceof KeyvRedis) {
      const client = store.client.isOpen ? store.client : await store.getClient();
      if (!client.isOpen) {
        throw new Error('Redis client is not connected');
      }
      if ('ping' in client && typeof client.ping === 'function') {
        await client.ping();
        return;
      }
    }

    await this.cache.get(CACHE_HEALTH_PROBE_KEY);
  }

  async onApplicationShutdown(): Promise<void> {
    await this.cache.disconnect();
  }
}
