import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { ApiError, apiFetch } from './api-client';

const schema = z.object({ id: z.string() });

function stubFetch(implementation: () => Promise<Response>) {
  vi.stubGlobal('fetch', vi.fn(implementation));
}

afterEach(() => {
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

    const error = await apiFetch('/things', { schema }).catch((reason: unknown) => reason);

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

    const error = (await apiFetch('/things', { schema }).catch(
      (reason: unknown) => reason,
    )) as ApiError;

    expect(error.ctx?.validationErrors).toEqual([{ field: 'tags.0', message: 'Expected string' }]);
  });

  it('reports an unreachable API as a NetworkError, without inventing a ctx', async () => {
    const cause = new TypeError('Failed to fetch');
    stubFetch(() => Promise.reject(cause));

    const error = (await apiFetch('/things', { schema }).catch(
      (reason: unknown) => reason,
    )) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 0, error: 'NetworkError' });
    expect(error.ctx).toBeUndefined();
    expect(error.cause).toBe(cause);
  });

  it('reports a response that does not match its schema', async () => {
    stubFetch(() => Promise.resolve(Response.json({ id: 42 })));

    const error = (await apiFetch('/things', { schema }).catch(
      (reason: unknown) => reason,
    )) as ApiError;

    expect(error).toMatchObject({ error: 'InvalidResponse' });
    expect(error.ctx).toBeUndefined();
  });
});
