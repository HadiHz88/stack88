import { afterEach, describe, expect, it } from 'vitest';

import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { i18n } from '$/lib/i18n/i18n';

import { authErrorField, authErrorMessage } from './auth-errors.utils';

afterEach(async () => {
  await i18n.changeLanguage('en');
});

describe('authErrorMessage', () => {
  it('translates a known code in the active language', async () => {
    const error = new AuthRequestError({ code: 'INVALID_PASSWORD', message: 'Invalid password' });

    expect(authErrorMessage(error)).toBe('This password is incorrect.');

    await i18n.changeLanguage('fr');

    expect(authErrorMessage(error)).toBe('Ce mot de passe est incorrect.');
  });

  it('translates into the locale it is given, whatever the active language', () => {
    const error = new AuthRequestError({ code: 'INVALID_PASSWORD', message: 'Invalid password' });

    expect(authErrorMessage(error, 'fr')).toBe('Ce mot de passe est incorrect.');
    expect(authErrorMessage(new AuthRequestError({ status: 429 }), 'fr')).not.toMatch(/attempts/);
  });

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
