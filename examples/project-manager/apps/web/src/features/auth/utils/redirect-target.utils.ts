import { AUTH_HOME_REDIRECT, AUTH_SAME_ORIGIN_BASE } from '$/features/auth/model/auth.constants';
import type { RedirectTarget } from '$/features/auth/model/auth.types';
import { isAuthPath } from '$/lib/router.utils';

export function parseRedirectTarget(redirect: string | undefined): RedirectTarget {
  if (redirect === undefined || !redirect.startsWith('/')) {
    return { ...AUTH_HOME_REDIRECT };
  }

  let url: URL;

  try {
    url = new URL(redirect, AUTH_SAME_ORIGIN_BASE);
  } catch {
    return { ...AUTH_HOME_REDIRECT };
  }

  if (url.origin !== AUTH_SAME_ORIGIN_BASE) {
    return { ...AUTH_HOME_REDIRECT };
  }

  if (isAuthPath(url.pathname)) {
    return { ...AUTH_HOME_REDIRECT };
  }

  return {
    pathname: url.pathname,
    search: Object.fromEntries(url.searchParams.entries()),
  };
}
