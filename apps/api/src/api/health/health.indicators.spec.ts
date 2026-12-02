import { HealthIndicatorService } from '@nestjs/terminus';
import { describe, expect, it, vi } from 'vitest';

import type { CacheHealthProbe } from '../../core/cache/cache-health.probe.js';
import type { DrizzleDb } from '../../database/database.types.js';
import { DatabaseHealthIndicator } from './database.health-indicator.js';
import { RedisHealthIndicator } from './redis.health-indicator.js';

describe('DatabaseHealthIndicator', () => {
  it('reports up when the database answers', async () => {
    const db = {
      execute: vi.fn<() => Promise<unknown[]>>().mockResolvedValue([]),
    } as unknown as DrizzleDb;
    const indicator = new DatabaseHealthIndicator(new HealthIndicatorService(), db);

    await expect(indicator.isHealthy('database')).resolves.toMatchObject({
      database: { status: 'up' },
    });
  });

  it('sanitizes driver errors to "unreachable"', async () => {
    const db = {
      execute: vi
        .fn<() => Promise<unknown[]>>()
        .mockRejectedValue(new Error('connect ECONNREFUSED 10.0.0.5:5432')),
    } as unknown as DrizzleDb;
    const indicator = new DatabaseHealthIndicator(new HealthIndicatorService(), db);
    vi.spyOn(indicator['logger'], 'error').mockImplementation(() => undefined);

    const result = await indicator.isHealthy('database');

    expect(result).toMatchObject({
      database: { status: 'down', message: 'unreachable' },
    });
  });
});

describe('RedisHealthIndicator', () => {
  it('reports up with configured=false when Redis is not enabled', async () => {
    const probe = {
      isRedisConfigured: false,
      ping: vi.fn<() => Promise<void>>(),
    } as unknown as CacheHealthProbe;
    const indicator = new RedisHealthIndicator(new HealthIndicatorService(), probe);

    await expect(indicator.isHealthy('redis')).resolves.toEqual({
      redis: { status: 'up', configured: false },
    });
  });

  it('reports down with reason "unreachable" when Redis ping fails', async () => {
    const probe = {
      isRedisConfigured: true,
      ping: vi.fn<() => Promise<void>>().mockRejectedValue(new Error('ECONNREFUSED 10.0.0.9:6379')),
    } as unknown as CacheHealthProbe;
    const indicator = new RedisHealthIndicator(new HealthIndicatorService(), probe);
    vi.spyOn(indicator['logger'], 'error').mockImplementation(() => undefined);

    await expect(indicator.isHealthy('redis')).resolves.toEqual({
      redis: { status: 'down', configured: true, reason: 'unreachable' },
    });
  });
});
