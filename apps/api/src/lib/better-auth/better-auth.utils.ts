import { APIError } from 'better-auth/api';

import {
  AUTH_METHODS,
  TWO_FACTOR_CHALLENGE,
  USER_NAME_MAX_LENGTH,
  type AuthMethod,
} from '@stack88/schemas';

import { AUTH_METHOD_PATHS, AUTH_UPDATE_USER_PATH } from './better-auth.constants.js';
import type { RequestLike } from './better-auth.types.js';

export function requestLocale(source: RequestLike | Request | undefined): string | undefined {
  if (source === undefined) {
    return undefined;
  }

  const headers =
    source instanceof Request ? source.headers : (source.request?.headers ?? source.headers);

  return headers?.get('accept-language') ?? undefined;
}

export function disabledAuthPaths(methods: readonly AuthMethod[]): string[] {
  return AUTH_METHODS.filter((method) => !methods.includes(method)).flatMap((method) => [
    ...AUTH_METHOD_PATHS[method],
  ]);
}

export function isTwoFactorChallenge(response: unknown): boolean {
  return typeof response === 'object' && response !== null && 'twoFactorRedirect' in response;
}

// better-auth has already checked both addresses against the trusted origins.
export function magicLinkChallengeUrl(
  query: Record<string, unknown> | undefined,
  baseURL: string,
): string | undefined {
  const target = query?.['errorCallbackURL'] ?? query?.['callbackURL'];
  if (typeof target !== 'string') {
    return undefined;
  }

  const url = new URL(target, baseURL);
  url.searchParams.set('error', TWO_FACTOR_CHALLENGE.MAGIC_LINK_ERROR);
  return url.href;
}

// The admin plugin stays mounted for what it enforces (banned users cannot sign in, the session
// carries the role), but every route it adds lists or changes users, which is the users module's
// job, so none of them is served.
export function userRecordPaths(adminPlugin: { endpoints: Record<string, { path: string }> }) {
  return [AUTH_UPDATE_USER_PATH, ...Object.values(adminPlugin.endpoints).map(({ path }) => path)];
}

// Sign-up by mailed code or link creates the user with an empty name, and the email route takes any
// string. Every app parses the user with userSchema, so the record must satisfy it from the start.
function newUserName(name: string, email: string): string {
  const trimmed = name.trim();
  if (trimmed.length > USER_NAME_MAX_LENGTH) {
    throw new APIError('BAD_REQUEST', {
      message: `The name must be at most ${USER_NAME_MAX_LENGTH} characters.`,
    });
  }

  return trimmed || (email.split('@')[0] ?? email);
}

export function withNewUserName<T extends { name: string; email: string }>(
  user: T,
): Promise<{ data: T }> {
  return Promise.resolve({ data: { ...user, name: newUserName(user.name, user.email) } });
}
