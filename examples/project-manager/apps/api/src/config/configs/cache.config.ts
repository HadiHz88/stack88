import { registerAs, type ConfigType } from '@nestjs/config';

import { env } from '../env.js';

export const cacheConfig = registerAs('cache', () => ({
  redisUrl: env.CACHE_PROVIDER === 'redis' ? env.REDIS_URL : undefined,
}));

export type CacheConfig = ConfigType<typeof cacheConfig>;
