import type { AuthConfig, AuthMethod } from '@project-manager/schemas';

import { SIGN_IN_PRIMARY_METHODS } from '$/features/auth/model/auth.constants';
import type { AuthMethodFlags } from '$/features/auth/model/auth.types';

export function isAuthMethodAvailable(
  config: AuthConfig,
  method: AuthMethod,
  desktop: boolean,
): boolean {
  // A magic link opens the system browser, which would sign in there instead of the desktop app.
  return config.methods.includes(method) && !(desktop && method === 'magic-link');
}

export function authMethodFlags(config: AuthConfig, desktop: boolean): AuthMethodFlags {
  const has = (method: AuthMethod) => isAuthMethodAvailable(config, method, desktop);

  return {
    password: has('password'),
    emailCode: has('email-code'),
    magicLink: has('magic-link'),
    passkey: has('passkey'),
    twoFactor: has('two-factor'),
    confirmsEmail: has('password') && config.emailVerification !== 'off',
    // Google refuses to open inside an app's own window, and the desktop webview would drop the
    // cookie that ties its answer to the request.
    socialProviders: desktop ? [] : config.socialProviders,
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
