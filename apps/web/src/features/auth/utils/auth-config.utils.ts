import type { AuthConfig, AuthMethod } from '@stack88/schemas';

import { SIGN_IN_PRIMARY_METHODS } from '$/features/auth/model/auth.constants';
import type { AuthMethodFlags } from '$/features/auth/model/auth.types';

export function authMethodFlags(config: AuthConfig, desktop: boolean): AuthMethodFlags {
  // A magic link opens the system browser, which would sign in there instead of the desktop app.
  const has = (method: AuthMethod) =>
    config.methods.includes(method) && !(desktop && method === 'magic-link');

  return {
    password: has('password'),
    emailCode: has('email-code'),
    magicLink: has('magic-link'),
    passkey: has('passkey'),
    twoFactor: has('two-factor'),
    confirmsEmail: has('password') && config.emailVerification !== 'off',
    primary: SIGN_IN_PRIMARY_METHODS.find((method) => has(method)) ?? null,
  };
}

export function signInAlternatives(methods: AuthMethodFlags, passkeySupported: boolean) {
  return {
    passkey: methods.passkey && passkeySupported,
    code: methods.emailCode && methods.primary !== 'email-code',
    link: methods.magicLink && methods.primary !== 'magic-link',
  };
}
