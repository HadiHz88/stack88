import { AUTH_METHODS, type AuthMethod } from '@stack88/schemas';

import { AUTH_METHOD_PATHS, PROXY_KEYWORDS } from './better-auth.constants.js';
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
