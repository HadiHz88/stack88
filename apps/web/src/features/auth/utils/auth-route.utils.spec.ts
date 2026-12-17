import { isRedirect } from '@tanstack/react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AuthConfig } from '@stack88/schemas';

import { requireAuthMethod } from './auth-route.utils';

const config: AuthConfig = { methods: ['password', 'magic-link'], emailVerification: 'optional' };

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
