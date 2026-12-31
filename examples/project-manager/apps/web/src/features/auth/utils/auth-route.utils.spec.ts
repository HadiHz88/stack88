import { isRedirect } from '@tanstack/react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { TWO_FACTOR_CHALLENGE, type AuthConfig } from '@project-manager/schemas';

import { continueToTwoFactor, requireAuthMethod } from './auth-route.utils';

const config: AuthConfig = {
  methods: ['password', 'magic-link'],
  socialProviders: [],
  emailVerification: 'optional',
};

function redirectOf(run: () => void): unknown {
  try {
    run();
  } catch (thrown: unknown) {
    return thrown;
  }

  return undefined;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('requireAuthMethod', () => {
  it('lets the page load while its method is on', () => {
    expect(redirectOf(() => requireAuthMethod(config, 'magic-link'))).toBeUndefined();
  });

  it('sends the visitor to sign in when the method is off', () => {
    const thrown = redirectOf(() => requireAuthMethod(config, 'email-code'));

    expect(isRedirect(thrown)).toBe(true);
    expect(thrown).toMatchObject({ options: { to: '/sign-in' } });
  });

  it('keeps magic links out of the desktop app, whose links open the browser', () => {
    vi.stubGlobal('isTauri', true);

    expect(isRedirect(redirectOf(() => requireAuthMethod(config, 'magic-link')))).toBe(true);
    expect(redirectOf(() => requireAuthMethod(config, 'password'))).toBeUndefined();
  });
});

describe('continueToTwoFactor', () => {
  it('takes an opened magic link to the second step and keeps its target', () => {
    const search = { error: TWO_FACTOR_CHALLENGE.REDIRECT_ERROR, redirect: '/settings' };

    expect(redirectOf(() => continueToTwoFactor(search))).toMatchObject({
      options: { to: '/sign-in/two-factor', search: { redirect: '/settings' } },
    });
  });

  it('leaves an expired link on its page', () => {
    expect(redirectOf(() => continueToTwoFactor({ error: 'INVALID_TOKEN' }))).toBeUndefined();
  });
});
