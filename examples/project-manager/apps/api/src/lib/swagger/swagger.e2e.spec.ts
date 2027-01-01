import { beforeAll, describe, expect, it } from 'vitest';

import { createInMemoryTestApp } from '../../test/test-app.factory.js';
import type { TestApp } from '../../test/test-app.types.js';

describe('API documentation (e2e)', () => {
  let api: TestApp;

  beforeAll(async () => {
    api = await createInMemoryTestApp();
    return api.close;
  });

  it('serves the OpenAPI document with Nest /v1 and Better Auth routes', async () => {
    const docs = await api.adapter.inject({ method: 'GET', url: '/docs-json' });

    expect(docs.statusCode).toBe(200);
    const spec = docs.json<{ paths: Record<string, unknown> }>();
    expect(spec.paths['/v1/users/me']).toBeDefined();
    expect(Object.keys(spec.paths).some((path) => path.startsWith('/api/auth/'))).toBe(true);
  });

  it('serves the reference page on GET only', async () => {
    const page = await api.adapter.inject({ method: 'GET', url: '/docs' });
    expect(page.statusCode).toBe(200);
    expect(page.headers['content-type']).toContain('text/html');

    const post = await api.adapter.inject({ method: 'POST', url: '/docs-json' });
    expect(post.statusCode).toBe(404);
  });
});
