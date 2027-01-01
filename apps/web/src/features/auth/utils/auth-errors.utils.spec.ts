import { afterEach, describe, expect, it } from 'vitest';

import { SUPPORTED_LOCALES } from '@stack88/i18n';

import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { TOTP_UNAVAILABLE_CODE } from '$/features/auth/model/two-factor.constants';
import { i18n } from '$/lib/i18n/i18n';
import { I18N_RESOURCES } from '$/lib/i18n/i18n.constants';

import { authErrorField, authErrorMessage, socialErrorKey } from './auth-errors.utils';

afterEach(async () => {
  await i18n.changeLanguage('en');
});

describe('socialErrorKey', () => {
  it('explains a refusal, and says nothing when the person cancelled', () => {
    expect(socialErrorKey('account_not_linked')).toBe('errors.accountNotLinked');
    expect(socialErrorKey('state_mismatch')).toBe('errors.socialFailed');
    expect(socialErrorKey('access_denied')).toBeUndefined();
    expect(socialErrorKey('user_cancelled_authorize')).toBeUndefined();
    expect(socialErrorKey(undefined)).toBeUndefined();
  });
});

describe('authErrorMessage', () => {
  it.each(SUPPORTED_LOCALES)(
    'translates a known code when %s is the active language',
    async (locale) => {
      await i18n.changeLanguage(locale);

      expect(authErrorMessage(new AuthRequestError({ code: 'INVALID_PASSWORD' }))).toBe(
        I18N_RESOURCES[locale].auth.errors.invalidPassword,
      );
    },
  );

  it.each(SUPPORTED_LOCALES)(
    'translates into %s when given it, whatever the active language',
    (locale) => {
      const { auth, common } = I18N_RESOURCES[locale];

      expect(authErrorMessage(new AuthRequestError({ code: 'INVALID_PASSWORD' }), locale)).toBe(
        auth.errors.invalidPassword,
      );
      expect(authErrorMessage(new AuthRequestError({ code: TOTP_UNAVAILABLE_CODE }), locale)).toBe(
        auth.errors.totpUnavailable,
      );
      expect(authErrorMessage(new AuthRequestError({ status: 429 }), locale)).toBe(
        common.errors.tooManyRequests,
      );
    },
  );

  it('asks the user to wait when rate limited', () => {
    expect(authErrorMessage(new AuthRequestError({ status: 429 }))).toBe(
      'Too many attempts. Wait a moment and try again.',
    );
  });

  it('hides server failures behind a neutral message', () => {
    expect(authErrorMessage(new AuthRequestError({ status: 503, message: 'upstream down' }))).toBe(
      'The service is momentarily unavailable. Please try again shortly.',
    );
  });

  it('falls back to the server message for an unmapped code', () => {
    expect(
      authErrorMessage(
        new AuthRequestError({ code: 'SOMETHING_NEW', message: 'Raw', status: 400 }),
      ),
    ).toBe('Raw');
  });

  it('never shows the developer text of an error that did not come from the server', () => {
    expect(authErrorMessage(new Error('The API did not return a setup'))).toBe(
      'Something went wrong. Please try again.',
    );
  });

  it('reports an unreachable server as a network error', () => {
    expect(authErrorMessage(new TypeError('Failed to fetch'))).toBe(
      'The server could not be reached. Check your connection and try again.',
    );
  });
});

describe('authErrorField', () => {
  it('returns the field a code belongs to, and nothing for others', () => {
    const fields = { INVALID_PASSWORD: 'currentPassword' } as const;

    expect(authErrorField(new AuthRequestError({ code: 'INVALID_PASSWORD' }), fields)).toBe(
      'currentPassword',
    );
    expect(authErrorField(new AuthRequestError({ code: 'TOSTRING' }), fields)).toBeUndefined();
    expect(authErrorField(new Error('plain'), fields)).toBeUndefined();
  });
});
