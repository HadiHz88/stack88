import { Logger } from '@nestjs/common';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';
import { REQUEST_ID_HEADER } from './request-id.constants.js';

describe('Request logging (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  it.each([
    ['a route that answers', '/health/live', 200],
    ['a route the auth guard refuses', '/v1/users/me', 401],
    ['a path no route matches', '/v1/does-not-exist', 404],
    ['a route the auth library serves', '/api/auth/get-session', 200],
  ])('logs %s', async (_, url, statusCode) => {
    const log = vi.spyOn(Logger.prototype, 'log');

    const response = await api.adapter.inject({
      method: 'GET',
      url: `${url}?signature=secret`,
      headers: { [REQUEST_ID_HEADER]: 'request-1' },
    });

    expect(response.statusCode).toBe(statusCode);
    expect(log).toHaveBeenCalledWith('HTTP request', {
      requestId: 'request-1',
      method: 'GET',
      url,
      statusCode,
      durationMs: expect.any(Number) as number,
    });
  });
});
