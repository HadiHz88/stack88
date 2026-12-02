import { afterEach, describe, expect, it, vi } from 'vitest';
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
});
