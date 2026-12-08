import { beforeAll, describe, expect, it } from 'vitest';

import { ERROR_CODES } from '@stack88/schemas';

import { createInMemoryTestApp } from './test/test-app.factory.js';
import type { TestApp } from './test/test-app.types.js';
import { UNTRUSTED_ORIGIN } from './test/test.constants.js';

describe('HTTP pipeline (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  it('sets security headers and echoes x-request-id', async () => {
    const response = await api.adapter.inject({
      method: 'GET',
      url: '/health/live',
      headers: { 'x-request-id': 'e2e-req-1' },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['x-request-id']).toBe('e2e-req-1');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toBe('DENY');
  });

  it('refuses non-safe cross-origin writes from untrusted origins', async () => {
    const response = await api.adapter.inject({
      method: 'POST',
      url: '/v1/users/me',
      headers: { origin: UNTRUSTED_ORIGIN, host: 'localhost:3000' },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json()).toMatchObject({
      statusCode: 403,
      errorCode: ERROR_CODES.FORBIDDEN,
    });
  });
});
