import { afterEach, describe, expect, it, vi } from 'vitest';

import { usersContract } from '@monostack-kit/contracts';
import { ApiError } from '@monostack-kit/contracts/client';

import { setLocale } from '@/lib/i18n/i18n';

import { callEndpoint } from './api-client';

afterEach(async () => {
  await setLocale('en');
  vi.unstubAllGlobals();
});

describe('mobile callEndpoint', () => {
  it('sends the Better Auth session cookie and Accept-Language header and validates with userSchema', async () => {
    const now = new Date().toISOString();
    const fetchMock = vi.fn<() => Promise<Response>>(() =>
      Promise.resolve(
        Response.json({
          id: '00000000-0000-4000-8000-000000000001',
          email: 'ada@example.com',
          name: 'Ada Lovelace',
          role: 'user',
          image: null,
          emailVerified: true,
          createdAt: now,
          updatedAt: now,
        }),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    await setLocale('fr');

    const user = await callEndpoint(usersContract.me, {
      cookie: 'better-auth.session_token=secret',
    });

    expect(user.email).toBe('ada@example.com');
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/v1/users/me',
      expect.objectContaining({
        method: 'GET',
        credentials: 'omit',
        headers: {
          'accept-language': 'fr',
          cookie: 'better-auth.session_token=secret',
        },
      }),
    );
  });

  it('maps API error envelopes to ApiError with errorCode', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<() => Promise<Response>>(() =>
        Promise.resolve(
          Response.json(
            {
              statusCode: 401,
              error: 'Unauthorized',
              errorCode: 'UNAUTHORIZED',
              message: 'Authentication required',
            },
            { status: 401 },
          ),
        ),
      ),
    );

    let caught: unknown;
    try {
      await callEndpoint(usersContract.me);
    } catch (reason: unknown) {
      caught = reason;
    }

    expect(caught).toBeInstanceOf(ApiError);
    expect(caught).toMatchObject({ status: 401, errorCode: 'UNAUTHORIZED' });
  });
});
