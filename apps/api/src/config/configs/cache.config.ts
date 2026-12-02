import { registerAs, type ConfigType } from '@nestjs/config';

import { env } from '../env.js';

export const cacheConfig = registerAs('cache', () => ({
  provider: env.CACHE_PROVIDER,
  redis: {
    url: env.REDIS_URL,
  },
}));

export type CacheConfig = ConfigType<typeof cacheConfig>;
