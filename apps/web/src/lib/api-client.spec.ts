import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { defineEndpoint } from '@stack88/contracts';
import { ApiError } from '@stack88/contracts/client';
import { SUPPORTED_LOCALES } from '@stack88/i18n';

import { setLocale } from '$/lib/i18n/i18n';

import { apiFetch, callEndpoint } from './api-client';

const schema = z.object({ id: z.string() });

function stubFetch(implementation: () => Promise<Response>): void {
  vi.stubGlobal('fetch', vi.fn<() => Promise<Response>>(implementation));
}

async function expectReject(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
    throw new Error('Expected promise to reject.');
  } catch (reason: unknown) {
    return reason;
  }
}

afterEach(async () => {
  await setLocale('en');
  vi.unstubAllGlobals();
});

describe('apiFetch', () => {
  it('returns the parsed payload', async () => {
    stubFetch(() => Promise.resolve(Response.json({ id: 'abc', extra: 1 })));

    await expect(apiFetch('/things', { schema })).resolves.toEqual({ id: 'abc' });
  });

  it('maps an API error body to an ApiError', async () => {
    stubFetch(() =>
      Promise.resolve(
        Response.json(
          {
            statusCode: 409,
            error: 'Conflict',
            errorCode: 'EMAIL_TAKEN',
            message: 'Email already used.',
            ctx: { field: 'email' },
          },
          { status: 409 },
        ),
      ),
    );

    const error = await expectReject(apiFetch('/things', { schema }));

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 409,
      error: 'Conflict',
      errorCode: 'EMAIL_TAKEN',
      message: 'Email already used.',
      ctx: { field: 'email' },
    });
  });

  it('surfaces the validation errors a rejected payload carries', async () => {
    stubFetch(() =>
      Promise.resolve(
        Response.json(
          {
            statusCode: 400,
            error: 'Bad Request',
            message: 'Invalid payload',
            ctx: { validationErrors: [{ field: 'tags.0', message: 'Expected string' }] },
          },
          { status: 400 },
        ),
      ),
    );

    const error = (await expectReject(apiFetch('/things', { schema }))) as ApiError;

    expect(error.ctx?.validationErrors).toEqual([{ field: 'tags.0', message: 'Expected string' }]);
  });

  it('reports an unreachable API as a NetworkError, without inventing a ctx', async () => {
    const cause = new TypeError('Failed to fetch');
    stubFetch(() => Promise.reject(cause));

    const error = (await expectReject(apiFetch('/things', { schema }))) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 0, error: 'NetworkError' });
    expect(error.ctx).toBeUndefined();
    expect(error.cause).toBe(cause);
  });

  it('reports a response that does not match its schema', async () => {
    stubFetch(() => Promise.resolve(Response.json({ id: 42 })));

    const error = (await expectReject(apiFetch('/things', { schema }))) as ApiError;

    expect(error).toMatchObject({ error: 'InvalidResponse' });
    expect(error.ctx).toBeUndefined();
  });
});

describe('callEndpoint', () => {
  it.each(SUPPORTED_LOCALES)(
    'resolves params, query, method and the %s language, and parses the response from the contract',
    async (locale) => {
      const fetchMock = vi.fn<() => Promise<Response>>(() =>
        Promise.resolve(Response.json({ id: '42', name: 'Ada' })),
      );
      vi.stubGlobal('fetch', fetchMock);

      const endpoint = defineEndpoint({
        method: 'POST',
        path: '/teams/:teamId/items',
        params: z.object({ teamId: z.string() }),
        query: z.object({ draft: z.boolean().optional() }),
        body: z.object({ name: z.string() }),
        response: z.object({ id: z.string(), name: z.string() }),
      });

      await setLocale(locale);

      const result = await callEndpoint(endpoint, {
        params: { teamId: 'acme' },
        query: { draft: true },
        body: { name: 'Ada' },
      });

      expect(result).toEqual({ id: '42', name: 'Ada' });
      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost:3000/teams/acme/items?draft=true',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'accept-language': locale,
            'content-type': 'application/json',
          },
          body: JSON.stringify({ name: 'Ada' }),
        }),
      );
    },
  );
});
