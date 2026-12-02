import { PROXY_KEYWORDS } from './better-auth.constants.js';

export function expandTrustedProxies(entries: readonly string[] | undefined): string[] {
  if (!entries?.length) {
    return [];
  }

  return entries.flatMap((entry) => PROXY_KEYWORDS[entry.toLowerCase()] ?? [entry]);
}
