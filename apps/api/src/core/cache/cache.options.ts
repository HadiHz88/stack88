import { createKeyvNonBlocking } from '@keyv/redis';
import type { CacheOptions } from '@nestjs/cache-manager';
import { Logger } from '@nestjs/common';
import Keyv from 'keyv';

import type { CacheConfig } from '../../config/configs/cache.config.js';
import {
  CACHE_DEFAULT_TTL_MS,
  CACHE_LOGGER_CONTEXT,
  CACHE_NAMESPACE,
  REDIS_CONNECT_TIMEOUT_MS,
} from './cache.constants.js';

const cacheLogger = new Logger(CACHE_LOGGER_CONTEXT);

export function createCacheModuleOptions(config: CacheConfig): CacheOptions {
  if (config.provider === 'redis' && config.redis.url) {
    const store = createKeyvNonBlocking(config.redis.url, {
      namespace: CACHE_NAMESPACE,
      connectionTimeout: REDIS_CONNECT_TIMEOUT_MS,
    });
    store.on('error', (error: unknown) => {
      cacheLogger.warn(
        `Redis cache error: ${error instanceof Error ? error.message : String(error)}`,
      );
    });
    return { stores: [store], ttl: CACHE_DEFAULT_TTL_MS };
  }

  return { stores: [new Keyv()], ttl: CACHE_DEFAULT_TTL_MS };
}
