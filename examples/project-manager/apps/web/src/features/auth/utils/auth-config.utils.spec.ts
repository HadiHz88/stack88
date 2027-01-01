import { describe, expect, it } from 'vitest';

import { DEFAULT_AUTH_METHODS, type AuthConfig } from '@project-manager/schemas';

import { authMethodFlags, signInAlternatives } from './auth-config.utils';

const config = (
  methods: AuthConfig['methods'],
  emailVerification: AuthConfig['emailVerification'] = 'optional',
): AuthConfig => ({
  methods,
  socialProviders: ['google', 'github'],
  emailVerification,
});

describe('authMethodFlags', () => {
  it('leads with the password form and confirms emails by default', () => {
    expect(authMethodFlags(config([...DEFAULT_AUTH_METHODS]), false)).toEqual({
      password: true,
      emailCode: true,
      magicLink: false,
      passkey: true,
      twoFactor: true,
      confirmsEmail: true,
      socialProviders: ['google', 'github'],
      primary: 'password',
    });
  });

  it('leads with a code, then a link, when there is no password', () => {
    expect(authMethodFlags(config(['magic-link', 'email-code']), false).primary).toBe('email-code');
    expect(authMethodFlags(config(['magic-link', 'passkey']), false).primary).toBe('magic-link');
  });

  it('never asks a passwordless account to confirm its email, nor one when verification is off', () => {
    expect(authMethodFlags(config(['email-code']), false).confirmsEmail).toBe(false);
    expect(authMethodFlags(config(['password'], 'off'), false).confirmsEmail).toBe(false);
  });

  it('drops magic links in the desktop app, whose links open the browser', () => {
    const flags = authMethodFlags(config(['magic-link', 'passkey']), true);

    expect(flags.magicLink).toBe(false);
    expect(flags.primary).toBeNull();
  });

  it('drops Google and GitHub in the desktop app, which they cannot return to', () => {
    expect(authMethodFlags(config(['password']), true).socialProviders).toEqual([]);
  });
});

describe('signInAlternatives', () => {
  it('offers every other method, and passkeys only where the browser has them', () => {
    const flags = authMethodFlags(
      config(['password', 'email-code', 'magic-link', 'passkey']),
      false,
    );

    expect(signInAlternatives(flags, true)).toEqual({ passkey: true, code: true, link: true });
    expect(signInAlternatives(flags, false).passkey).toBe(false);
  });

  it('does not offer the method already on the page', () => {
    const flags = authMethodFlags(config(['email-code', 'magic-link']), false);

    expect(signInAlternatives(flags, true)).toEqual({ passkey: false, code: false, link: true });
  });
});
