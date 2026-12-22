import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { z } from 'zod';

import { defineEndpoint } from '../endpoint.factory.js';
import { createApiClient } from './api-client.factory.js';
import { ApiError } from './api.error.js';

describe('createApiClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends locale and custom headers and validates the response', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ id: 'u1' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const endpoint = defineEndpoint({
      method: 'GET',
      path: '/v1/items/:id',
      params: z.object({ id: z.string() }),
      query: z.object({ verbose: z.boolean().optional() }),
      response: z.object({ id: z.string() }),
    });

    const client = createApiClient({
      baseUrl: 'https://api.example.com',
      credentials: 'include',
      getLocale: () => 'fr',
      getHeaders: () => ({ cookie: 'sid=abc' }),
    });

    const data = await client.callEndpoint(endpoint, { params: { id: 'u1' } });

    expect(data).toEqual({ id: 'u1' });
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.example.com/v1/items/u1',
      expect.objectContaining({
        method: 'GET',
        credentials: 'include',
        headers: { cookie: 'sid=abc', 'accept-language': 'fr' },
      }),
    );
  });

  it('maps API error payloads into ApiError instances', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(
        new Response(
          JSON.stringify({
            statusCode: 401,
            error: 'Unauthorized',
            errorCode: 'UNAUTHORIZED',
            message: 'Sign in required.',
          }),
          { status: 401 },
        ),
      ),
    );

    const client = createApiClient({ baseUrl: 'https://api.example.com' });

    await expect(client.apiFetch('/v1/me', { schema: z.object({}) })).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      error: 'Unauthorized',
      errorCode: 'UNAUTHORIZED',
      message: 'Sign in required.',
      sentByApi: true,
    });
  });

  it('marks the messages it wrote itself, which the API did not translate', async () => {
    const client = createApiClient({ baseUrl: 'https://api.example.com' });
    const call = () => client.apiFetch('/v1/me', { schema: z.string() });

    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline')));
    await expect(call()).rejects.toMatchObject({ error: 'NetworkError', sentByApi: false });

    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(new Response('<html>Bad Gateway</html>', { status: 502 })),
    );
    await expect(call()).rejects.toMatchObject({ status: 502, sentByApi: false });

    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(Response.json({ wrong: true })));
    await expect(call()).rejects.toMatchObject({ error: 'InvalidResponse', sentByApi: false });
  });

  it('wraps network failures and schema mismatches as ApiError', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new TypeError('offline')));
    const client = createApiClient({ baseUrl: 'https://api.example.com' });

    await expect(client.apiFetch('/v1/me', { schema: z.string() })).rejects.toBeInstanceOf(
      ApiError,
    );

    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ wrong: true }))),
    );

    await expect(client.apiFetch('/v1/me', { schema: z.string() })).rejects.toMatchObject({
      error: 'InvalidResponse',
    });
  });

  // Checked by `tsc`: each `@ts-expect-error` fails the typecheck if its call compiles.
  it('requires the options that carry a declared body or path params', () => {
    const client = createApiClient({ baseUrl: 'https://api.example.com' });
    const item = z.object({ id: z.string() });
    const createItem = defineEndpoint({
      method: 'POST',
      path: '/v1/items',
      body: z.object({ name: z.string() }),
      response: item,
    });
    const getItem = defineEndpoint({
      method: 'GET',
      path: '/v1/items/:id',
      params: z.object({ id: z.string() }),
      response: item,
    });
    const listItems = defineEndpoint({ method: 'GET', path: '/v1/items', response: z.array(item) });

    expectTypeOf(client.callEndpoint<typeof createItem>).toBeCallableWith(createItem, {
      body: { name: 'Ada' },
    });
    // @ts-expect-error the endpoint declares a body
    expectTypeOf(client.callEndpoint<typeof createItem>).toBeCallableWith(createItem);
    // @ts-expect-error the endpoint declares a body
    expectTypeOf(client.callEndpoint<typeof createItem>).toBeCallableWith(createItem, {});
    // @ts-expect-error the endpoint declares path params
    expectTypeOf(client.callEndpoint<typeof getItem>).toBeCallableWith(getItem);
    expectTypeOf(client.callEndpoint<typeof listItems>).toBeCallableWith(listItems);
  });
});
