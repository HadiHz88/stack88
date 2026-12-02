import KeyvRedis, { createKeyvNonBlocking } from '@keyv/redis';
import { CACHE_MANAGER, CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { Global, Inject, Injectable, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import type { Cache } from 'cache-manager';
import Keyv from 'keyv';

import { cacheConfig } from '../../config/configs/cache.config.js';
import { CacheHealthProbe } from './cache-health.probe.js';

const DEFAULT_TTL_MS = 60_000;
const REDIS_CONNECT_TIMEOUT_MS = 5_000;

@Injectable()
class CacheManagerHealthProbe extends CacheHealthProbe implements OnApplicationShutdown {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
    @Inject(cacheConfig.KEY) private readonly config: ConfigType<typeof cacheConfig>,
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

    const store = this.cache.stores[0]?.store;
    if (store instanceof KeyvRedis) {
      const client = await store.getClient();
      if ('ping' in client && typeof client.ping === 'function') {
        await client.ping();
        return;
      }
    }

    await this.cache.get('__health__');
  }

  async onApplicationShutdown(): Promise<void> {
    await this.cache.disconnect();
  }
}

@Global()
@Module({
  imports: [
    ConfigModule.forFeature(cacheConfig),
    NestCacheModule.registerAsync({
      imports: [ConfigModule.forFeature(cacheConfig)],
      inject: [cacheConfig.KEY],
      useFactory: (config: ConfigType<typeof cacheConfig>) => {
        const store =
          config.provider === 'redis' && config.redis.url
            ? createKeyvNonBlocking(config.redis.url, {
                namespace: 'cache',
                connectionTimeout: REDIS_CONNECT_TIMEOUT_MS,
              })
            : new Keyv();

        return { stores: [store], ttl: DEFAULT_TTL_MS };
      },
    }),
  ],
  providers: [{ provide: CacheHealthProbe, useClass: CacheManagerHealthProbe }],
  exports: [NestCacheModule, CacheHealthProbe],
})
export class AppCacheModule {}
