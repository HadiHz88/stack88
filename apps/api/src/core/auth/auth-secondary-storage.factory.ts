import type { SecondaryStorage } from 'better-auth';

import type { CacheKvService } from '../cache/cache-kv.service.js';
import { AUTH_CACHE_PREFIX } from './auth.constants.js';

export function createAuthSecondaryStorage(kv: CacheKvService): SecondaryStorage {
  const key = (raw: string): string => `${AUTH_CACHE_PREFIX}${raw}`;

  return {
    get: (raw) => kv.get(key(raw)),
    set: (raw, value, ttl) => kv.set(key(raw), value, ttl),
    delete: (raw) => kv.delete(key(raw)),
    getAndDelete: (raw) => kv.getAndDelete(key(raw)),
    increment: (raw, ttl) => kv.increment(key(raw), ttl),
  };
}
