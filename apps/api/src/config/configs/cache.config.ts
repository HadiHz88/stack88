import { registerAs } from '@nestjs/config';

import { env } from '../env.js';

export const cacheConfig = registerAs('cache', () => ({
  provider: env.CACHE_PROVIDER,
  redis: {
    url: env.REDIS_URL,
  },
}));
