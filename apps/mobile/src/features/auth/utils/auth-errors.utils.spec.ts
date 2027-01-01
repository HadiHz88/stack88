import { afterEach, describe, expect, it } from 'vitest';

import { SUPPORTED_LOCALES } from '@stack88/i18n';

import { i18n, setLocale } from '@/lib/i18n/i18n';
import { I18N_RESOURCES } from '@/lib/i18n/i18n.constants';

import { authErrorKey } from './auth-errors.utils';

const messageOf = (error: unknown) => i18n.t(authErrorKey(error), { ns: ['auth', 'common'] });

afterEach(async () => {
  await setLocale('en');
});

describe('authErrorKey', () => {
  it.each(SUPPORTED_LOCALES)('shows a wrong password in %s', async (locale) => {
    await setLocale(locale);

    expect(
      messageOf({
        code: 'INVALID_EMAIL_OR_PASSWORD',
        message: 'Invalid email or password',
        status: 401,
      }),
    ).toBe(I18N_RESOURCES[locale].auth.errors.invalidCredentials);
  });

  it('points an unconfirmed account to the web app', () => {
    expect(authErrorKey({ code: 'EMAIL_NOT_VERIFIED', status: 403 })).toBe(
      'mobileApp.confirmEmailOnWeb',
    );
  });

  it.each([
    ['a rate limit', { status: 429 }, 'Too many attempts. Wait a moment and try again.'],
    [
      'a server failure',
      { status: 503, message: 'upstream down' },
      'The service is momentarily unavailable. Please try again shortly.',
    ],
    [
      'an unreachable API',
      new TypeError('Network request failed'),
      'The server could not be reached. Check your connection and try again.',
    ],
    [
      'a code without copy',
      { code: 'SOMETHING_NEW', message: 'Raw', status: 400 },
      'Something went wrong. Please try again.',
    ],
  ])('uses the shared copy for %s, never the raw text', (_, error, message) => {
    expect(messageOf(error)).toBe(message);
  });
});
