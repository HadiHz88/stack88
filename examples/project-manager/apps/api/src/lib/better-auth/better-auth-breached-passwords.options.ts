import { setTimeout } from 'node:timers/promises';
import type { BetterAuthPlugin } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { isPasswordCompromised } from 'better-auth/plugins';

import {
  AUTH_BREACHED_PASSWORD_ERROR,
  AUTH_BREACHED_PASSWORD_TIMEOUT_MS,
  AUTH_NEW_PASSWORD_PATHS,
} from './better-auth.constants.js';

// Undefined when the service is slow or down, which must not stop people from signing up.
function lookUp(password: string): Promise<boolean | undefined> {
  return Promise.race([
    isPasswordCompromised(password),
    setTimeout(AUTH_BREACHED_PASSWORD_TIMEOUT_MS, undefined, { ref: false }),
  ]).catch(() => undefined);
}

// Sign-up and the reset by code call it `password`, the other routes `newPassword`.
function chosenPassword(body: unknown): unknown {
  if (typeof body !== 'object' || body === null) {
    return undefined;
  }

  if ('newPassword' in body) {
    return body.newPassword;
  }

  return 'password' in body ? body.password : undefined;
}

const refuseBreachedPassword = createAuthMiddleware(async (ctx) => {
  const password = chosenPassword(ctx.body);

  if (typeof password !== 'string') {
    return;
  }

  const isBreached = await lookUp(password);

  if (isBreached === undefined) {
    ctx.context.logger.warn('Could not check a new password against known breaches; accepted it.');
  }

  if (isBreached) {
    throw new APIError('BAD_REQUEST', {
      code: AUTH_BREACHED_PASSWORD_ERROR,
      message: 'This password has appeared in a data breach.',
    });
  }
});

// The `haveIBeenPwned` plugin does its lookup inside the sign-up's transaction, so a slow service
// would hold a database connection for each sign-up. A hook runs before the transaction opens.
export function buildBreachedPasswordsPlugin() {
  return {
    id: 'breached-passwords',
    hooks: {
      before: [
        {
          matcher: ({ path }) => AUTH_NEW_PASSWORD_PATHS.some((known) => known === path),
          handler: refuseBreachedPassword,
        },
      ],
    },
  } as const satisfies BetterAuthPlugin;
}
