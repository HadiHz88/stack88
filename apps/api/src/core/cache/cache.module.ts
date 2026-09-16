import { Global, Module } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';

import { cacheConfig } from '../../config/cache.config.js';
import { KeyvRedisCacheService } from '../../lib/keyv-redis/keyv-redis.service.js';
import { CacheService } from './cache.service.js';
import { MemoryCacheService } from './memory-cache.service.js';

function createCacheService(config: ConfigType<typeof cacheConfig>): CacheService {
  if (config.provider === 'memory') {
    return new MemoryCacheService();
  }

  // The environment schema already refuses this combination; the check is what
  // narrows the optional variable for the compiler.
  if (config.redis.url === undefined) {
    throw new Error('CACHE_PROVIDER is "redis" but REDIS_URL is missing');
  }

  return new KeyvRedisCacheService({ url: config.redis.url });
}

@Global()
@Module({
  imports: [ConfigModule.forFeature(cacheConfig)],
  providers: [
    {
      provide: CacheService,
      inject: [cacheConfig.KEY],
      useFactory: createCacheService,
    },
  ],
  exports: [CacheService],
})
export class CacheModule {}
