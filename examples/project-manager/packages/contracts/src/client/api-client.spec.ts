import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { z } from 'zod';

import { defineEndpoint } from '../endpoint.factory.js';
import { createApiClient } from './api-client.factory.js';
import { ApiError } from './api.error.js';

describe('createApiClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  // Answers only once its signal aborts, as `fetch` does for a server that never replies.
  const hangingFetch = () =>
    vi.fn<typeof fetch>(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          const signal = init?.signal;
          const fail = (): void => {
            reject(signal?.reason ?? new Error('aborted'));
          };

          if (signal?.aborted) {
            fail();
          } else {
            signal?.addEventListener('abort', fail);
          }
        }),
    );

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

  it('carries the request id of the answer that failed', async () => {
    const headers = { 'x-request-id': 'request-1' };
    const client = createApiClient({ baseUrl: 'https://api.example.com' });
    const call = () => client.apiFetch('/v1/me', { schema: z.string() });

    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 500, headers })),
    );
    await expect(call()).rejects.toMatchObject({ status: 500, requestId: 'request-1' });

    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>().mockResolvedValue(Response.json({ wrong: true }, { headers })),
    );
    await expect(call()).rejects.toMatchObject({
      error: 'InvalidResponse',
      requestId: 'request-1',
    });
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

  it('reports a body that stops arriving as a network failure', async () => {
    const body = new ReadableStream({
      start(controller) {
        controller.error(new TypeError('terminated'));
      },
    });
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(new Response(body)));
    const client = createApiClient({ baseUrl: 'https://api.example.com' });

    await expect(client.apiFetch('/v1/me', { schema: z.string() })).rejects.toMatchObject({
      status: 0,
      error: 'NetworkError',
    });
  });

  it('awaits headers that are read asynchronously', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json('ok'));
    vi.stubGlobal('fetch', fetchMock);
    const client = createApiClient({
      baseUrl: 'https://api.example.com',
      getHeaders: () => Promise.resolve({ cookie: 'sid=abc' }),
    });

    await client.apiFetch('/v1/me', { schema: z.string() });

    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.example.com/v1/me',
      expect.objectContaining({ headers: { cookie: 'sid=abc' } }),
    );
  });

  it('gives up on a call that outlasts the timeout, and says so', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', hangingFetch());
    const client = createApiClient({ baseUrl: 'https://api.example.com', timeoutMs: 500 });

    const call = expect(client.apiFetch('/v1/me', { schema: z.string() })).rejects.toMatchObject({
      name: 'ApiError',
      status: 0,
      error: 'Timeout',
      sentByApi: false,
    });
    await vi.advanceTimersByTimeAsync(500);

    await call;
  });

  it('times out after 30 seconds unless told otherwise', async () => {
    vi.useFakeTimers();
    const fetchMock = hangingFetch();
    vi.stubGlobal('fetch', fetchMock);
    const client = createApiClient({ baseUrl: 'https://api.example.com' });

    const call = expect(client.apiFetch('/v1/me', { schema: z.string() })).rejects.toMatchObject({
      error: 'Timeout',
    });
    await vi.advanceTimersByTimeAsync(29_999);
    expect(fetchMock.mock.calls[0]?.[1]?.signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);

    await call;
  });

  it('leaves no timer behind once the API has answered', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(Response.json('ok')));
    const client = createApiClient({ baseUrl: 'https://api.example.com' });

    await client.apiFetch('/v1/me', { schema: z.string() });

    expect(vi.getTimerCount()).toBe(0);
  });

  it("rethrows the caller's abort as it is, not as an ApiError", async () => {
    const fetchMock = hangingFetch();
    vi.stubGlobal('fetch', fetchMock);
    const client = createApiClient({ baseUrl: 'https://api.example.com' });
    const controller = new AbortController();
    const reason = new Error('left the page');

    const call = client.apiFetch('/v1/me', { schema: z.string(), signal: controller.signal });
    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalled();
    });
    controller.abort(reason);

    await expect(call).rejects.toBe(reason);
  });

  it('rethrows an abort that came before the call', async () => {
    vi.stubGlobal('fetch', hangingFetch());
    const client = createApiClient({ baseUrl: 'https://api.example.com' });
    const reason = new Error('left the page');

    await expect(
      client.apiFetch('/v1/me', { schema: z.string(), signal: AbortSignal.abort(reason) }),
    ).rejects.toBe(reason);
  });

  it('refuses a query value it cannot put in the URL instead of dropping it', () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);
    const client = createApiClient({ baseUrl: 'https://api.example.com' });
    const listUsers = defineEndpoint({
      method: 'GET',
      path: '/v1/users',
      query: z.object({ role: z.array(z.string()).optional() }),
      response: z.array(z.string()),
    });

    expect(() => client.callEndpoint(listUsers, { query: { role: ['admin', 'user'] } })).toThrow(
      'Query parameter "role" for "/v1/users" must be a string, a number or a boolean',
    );
    expect(fetchMock).not.toHaveBeenCalled();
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

  it('requires a query whose schema has a field with no default', () => {
    const client = createApiClient({ baseUrl: 'https://api.example.com' });
    const items = z.array(z.object({ id: z.string() }));
    const searchItems = defineEndpoint({
      method: 'GET',
      path: '/v1/items/search',
      query: z.object({ q: z.string(), page: z.coerce.number().default(1) }),
      response: items,
    });
    const listItems = defineEndpoint({
      method: 'GET',
      path: '/v1/items',
      query: z.object({ q: z.string().optional(), page: z.coerce.number().default(1) }),
      response: items,
    });

    expectTypeOf(client.callEndpoint<typeof searchItems>).toBeCallableWith(searchItems, {
      query: { q: 'ada' },
    });
    // @ts-expect-error the query has a required field
    expectTypeOf(client.callEndpoint<typeof searchItems>).toBeCallableWith(searchItems);
    // @ts-expect-error the query has a required field
    expectTypeOf(client.callEndpoint<typeof searchItems>).toBeCallableWith(searchItems, {});
    expectTypeOf(client.callEndpoint<typeof listItems>).toBeCallableWith(listItems);
    expectTypeOf(client.callEndpoint<typeof listItems>).toBeCallableWith(listItems, {});
  });
});
