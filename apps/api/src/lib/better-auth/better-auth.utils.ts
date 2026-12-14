import { AUTH_METHODS, type AuthMethod } from '@stack88/schemas';

import {
  AUTH_METHOD_PATHS,
  AUTH_UPDATE_USER_PATH,
  PROXY_KEYWORDS,
} from './better-auth.constants.js';
import type { RequestLike } from './better-auth.types.js';

export function expandTrustedProxies(entries: readonly string[] | undefined): string[] {
  if (!entries?.length) {
    return [];
  }

  return entries.flatMap((entry) => PROXY_KEYWORDS[entry.toLowerCase()] ?? [entry]);
}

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

// The admin plugin stays mounted for what it enforces (banned users cannot sign in, the session
// carries the role), but every route it adds lists or changes users, which is the users module's
// job, so none of them is served.
export function userRecordPaths(adminPlugin: { endpoints: Record<string, { path: string }> }) {
  return [AUTH_UPDATE_USER_PATH, ...Object.values(adminPlugin.endpoints).map(({ path }) => path)];
}
