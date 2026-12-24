import { HealthIndicatorService } from '@nestjs/terminus';
import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';

import { CacheKvService } from '../../core/cache/cache-kv.service.js';
import { RedisHealthIndicator } from './redis.health-indicator.js';

async function createIndicator(probe: Pick<CacheKvService, 'isRedisEnabled' | 'ping'>) {
  const moduleRef = await Test.createTestingModule({
    providers: [
      RedisHealthIndicator,
      HealthIndicatorService,
      { provide: CacheKvService, useValue: probe },
    ],
  }).compile();

  return moduleRef.get(RedisHealthIndicator);
}

describe('RedisHealthIndicator', () => {
  it('reports up with configured=false when Redis is not enabled', async () => {
    const indicator = await createIndicator({
      isRedisEnabled: false,
      ping: vi.fn<() => Promise<void>>(),
    });

    await expect(indicator.isHealthy('redis')).resolves.toEqual({
      redis: { status: 'up', configured: false },
    });
  });

  it('reports down with reason "unreachable" when Redis ping fails', async () => {
    const indicator = await createIndicator({
      isRedisEnabled: true,
      ping: vi.fn<() => Promise<void>>().mockRejectedValue(new Error('ECONNREFUSED 10.0.0.9:6379')),
    });
    vi.spyOn(indicator['logger'], 'error').mockImplementation(() => undefined);

    await expect(indicator.isHealthy('redis')).resolves.toEqual({
      redis: { status: 'down', configured: true, reason: 'unreachable' },
    });
  });
});
