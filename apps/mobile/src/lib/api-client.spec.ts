import { afterEach, describe, expect, it, vi } from 'vitest';

import { usersContract } from '@stack88/contracts';
import { ApiError } from '@stack88/contracts/client';
import { SUPPORTED_LOCALES } from '@stack88/i18n';

import { setLocale } from '@/lib/i18n/i18n';

import { callEndpoint } from './api-client';

const getCookie = vi.hoisted(() => vi.fn<() => Promise<string>>());

vi.mock('./auth-client', () => ({ authClient: { getCookie } }));

afterEach(async () => {
  await setLocale('en');
  vi.unstubAllGlobals();
});

describe('mobile callEndpoint', () => {
  it.each(SUPPORTED_LOCALES)(
    'sends the Better Auth session cookie and Accept-Language %s and validates with userSchema',
    async (locale) => {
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
      getCookie.mockResolvedValue('better-auth.session_token=secret');
      await setLocale(locale);

      const user = await callEndpoint(usersContract.me);

      expect(user.email).toBe('ada@example.com');
      expect(fetchMock).toHaveBeenCalledWith(
        'http://localhost:3000/v1/users/me',
        expect.objectContaining({
          method: 'GET',
          credentials: 'omit',
          headers: {
            'accept-language': locale,
            cookie: 'better-auth.session_token=secret',
          },
        }),
      );
    },
  );

  it('sends no cookie header when nobody is signed in', async () => {
    const fetchMock = vi.fn<() => Promise<Response>>(() =>
      Promise.resolve(Response.json({ statusCode: 401, error: 'Unauthorized' }, { status: 401 })),
    );
    vi.stubGlobal('fetch', fetchMock);
    getCookie.mockResolvedValue('');

    await expect(callEndpoint(usersContract.me)).rejects.toBeInstanceOf(ApiError);

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/v1/users/me',
      expect.objectContaining({ headers: { 'accept-language': 'en' } }),
    );
  });

  it('maps API error envelopes to ApiError with errorCode', async () => {
    getCookie.mockResolvedValue('');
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
