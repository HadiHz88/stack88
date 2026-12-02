export const DATABASE_HEALTH_TIMEOUT_MS = 3_000;
export const REDIS_HEALTH_TIMEOUT_MS = 2_000;
export const HEALTH_UNREACHABLE_REASON = 'unreachable';

export const HEALTH_INDICATOR_KEYS = {
  DATABASE: 'database',
  REDIS: 'redis',
} as const;
