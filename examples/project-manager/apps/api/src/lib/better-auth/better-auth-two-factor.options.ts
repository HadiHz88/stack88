import type { BetterAuthPlugin } from 'better-auth';
import { createAuthMiddleware, getOAuthState, getSessionFromCtx } from 'better-auth/api';
import { parseSetCookieHeader, setRequestCookie } from 'better-auth/cookies';
import { twoFactor } from 'better-auth/plugins';

import { TWO_FACTOR_CHALLENGE } from '@project-manager/schemas';

import {
  AUTH_APP_NAME,
  AUTH_INBOX_SIGN_IN_PATHS,
  AUTH_MAGIC_LINK_VERIFY_PATH,
  AUTH_SOCIAL_CALLBACK_PATH,
  AUTH_SOCIAL_SIGN_IN_PATHS,
  AUTH_TWO_FACTOR_COOKIE_NAME,
  AUTH_TWO_FACTOR_PATH_PREFIX,
  AUTH_VERIFY_EMAIL_PATH,
} from './better-auth.constants.js';
import { challengeRedirectUrl, isTwoFactorChallenge } from './better-auth.utils.js';

// Someone confirming their address from inside the app is already past the second step. Without a
// new session to look at, the plugin's hook leaves the response alone.
const keepSignedInPerson = createAuthMiddleware(async (ctx) => {
  const { newSession } = ctx.context;
  const current = newSession ? await getSessionFromCtx(ctx) : null;

  if (current && current.user.id === newSession?.user.id) {
    ctx.context.setNewSession(null);
  }
});

// A magic link is opened by the browser, which needs a page and not the JSON challenge.
const redirectMagicLink = createAuthMiddleware((ctx) => {
  const target: unknown = ctx.query?.['errorCallbackURL'] ?? ctx.query?.['callbackURL'];
  const url = challengeRedirectUrl(target, ctx.context.baseURL);

  if (isTwoFactorChallenge(ctx.context.returned) && url !== undefined) {
    return Promise.reject(ctx.redirect(url));
  }

  return Promise.resolve();
});

// So is the page a social provider sends back to, whose addresses travel in the OAuth state.
const redirectSocialSignIn = createAuthMiddleware(async (ctx) => {
  const state = isTwoFactorChallenge(ctx.context.returned) ? await getOAuthState() : null;
  const url = challengeRedirectUrl(state?.errorURL, ctx.context.baseURL);

  if (url !== undefined) {
    throw ctx.redirect(url);
  }
});

// The desktop webview drops the challenge cookie as it drops the session's, so the challenge also
// travels in headers, the way `bearer()` does for the session.
const exposeChallenge = createAuthMiddleware((ctx) => {
  const cookies = parseSetCookieHeader(ctx.context.responseHeaders?.get('set-cookie') ?? '');
  const name = ctx.context.createAuthCookie(AUTH_TWO_FACTOR_COOKIE_NAME).name;
  const challenge = cookies.get(name)?.value;

  if (isTwoFactorChallenge(ctx.context.returned) && challenge) {
    ctx.setHeader(TWO_FACTOR_CHALLENGE.RESPONSE_HEADER, challenge);
    ctx.setHeader('access-control-expose-headers', TWO_FACTOR_CHALLENGE.RESPONSE_HEADER);
  }

  return Promise.resolve();
});

const readChallenge = createAuthMiddleware((ctx) => {
  const challenge = ctx.headers?.get(TWO_FACTOR_CHALLENGE.REQUEST_HEADER);
  const headers = new Headers(ctx.headers);

  if (challenge) {
    const { name } = ctx.context.createAuthCookie(AUTH_TWO_FACTOR_COOKIE_NAME);
    setRequestCookie(headers, name, challenge);
  }

  return Promise.resolve(challenge ? { context: { headers } } : undefined);
});

const CHALLENGED_PATHS: readonly string[] = [
  ...AUTH_INBOX_SIGN_IN_PATHS,
  ...AUTH_SOCIAL_SIGN_IN_PATHS,
];

export function buildTwoFactorPlugin() {
  // No `otpOptions`: a mailed second code would let the inbox alone through, after a mailed first
  // code or a password reset.
  const plugin = twoFactor({ issuer: AUTH_APP_NAME });

  // Annotated, or declaration emit names the handlers' types by a path only this package has.
  const hooks: NonNullable<BetterAuthPlugin['hooks']> = {
    before: [
      {
        matcher: ({ path }) => path?.startsWith(AUTH_TWO_FACTOR_PATH_PREFIX) === true,
        handler: readChallenge,
      },
    ],
    // The order matters: each hook reads what the one before it left.
    after: [
      {
        matcher: ({ path }) => path === AUTH_VERIFY_EMAIL_PATH,
        handler: keepSignedInPerson,
      },
      // The plugin only challenges password sign-ins by itself.
      ...plugin.hooks.after.map((hook) => ({
        ...hook,
        matcher: (context: Parameters<typeof hook.matcher>[0]) =>
          hook.matcher(context) || CHALLENGED_PATHS.includes(context.path ?? ''),
      })),
      { matcher: () => true, handler: exposeChallenge },
      {
        matcher: ({ path }) => path === AUTH_MAGIC_LINK_VERIFY_PATH,
        handler: redirectMagicLink,
      },
      {
        matcher: ({ path }) => path === AUTH_SOCIAL_CALLBACK_PATH,
        handler: redirectSocialSignIn,
      },
    ],
  };

  return { ...plugin, hooks };
}
