import { beforeAll, describe, expect, it } from 'vitest';

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';

describe('Health (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  it('answers the liveness probe', async () => {
    const live = await api.adapter.inject({ method: 'GET', url: '/health/live' });

    expect(live.statusCode).toBe(200);
  });

  it('reports the database up and Redis unconfigured on the memory cache', async () => {
    const ready = await api.adapter.inject({ method: 'GET', url: '/health' });

    expect(ready.statusCode).toBe(200);
    expect(ready.json()).toMatchObject({
      status: 'ok',
      details: {
        database: { status: 'up' },
        redis: { status: 'up', configured: false },
      },
    });
  });
});
