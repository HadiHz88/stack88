import { getDrizzleToken } from '@nestjs/drizzle';
import { HealthIndicatorService } from '@nestjs/terminus';
import { Test } from '@nestjs/testing';
import { describe, expect, it, vi } from 'vitest';

import { DatabaseHealthIndicator } from './database.health-indicator.js';

async function createIndicator(execute: () => Promise<unknown[]>) {
  const moduleRef = await Test.createTestingModule({
    providers: [
      DatabaseHealthIndicator,
      HealthIndicatorService,
      { provide: getDrizzleToken(), useValue: { execute } },
    ],
  }).compile();

  return moduleRef.get(DatabaseHealthIndicator);
}

describe('DatabaseHealthIndicator', () => {
  it('reports up when the database answers', async () => {
    const indicator = await createIndicator(
      vi.fn<() => Promise<unknown[]>>().mockResolvedValue([]),
    );

    await expect(indicator.isHealthy('database')).resolves.toMatchObject({
      database: { status: 'up' },
    });
  });

  it('sanitizes driver errors to "unreachable"', async () => {
    const indicator = await createIndicator(
      vi
        .fn<() => Promise<unknown[]>>()
        .mockRejectedValue(new Error('connect ECONNREFUSED 10.0.0.5:5432')),
    );
    vi.spyOn(indicator['logger'], 'error').mockImplementation(() => undefined);

    await expect(indicator.isHealthy('database')).resolves.toMatchObject({
      database: { status: 'down', message: 'unreachable' },
    });
  });
});
