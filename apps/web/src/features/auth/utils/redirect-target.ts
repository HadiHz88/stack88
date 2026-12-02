type RedirectTarget = {
  pathname: string;
  search: Record<string, string>;
};

const HOME: RedirectTarget = { pathname: '/', search: {} };

// Any base works: a target is rejected unless it resolves back to it.
const SAME_ORIGIN_BASE = 'http://redirect.invalid';

const AUTH_PATHS = ['/sign-in', '/sign-up', '/forgot-password', '/reset-password'];

export function parseRedirectTarget(redirect: string | undefined): RedirectTarget {
  if (redirect === undefined || !redirect.startsWith('/')) return HOME;

  let url: URL;

  try {
    url = new URL(redirect, SAME_ORIGIN_BASE);
  } catch {
    return HOME;
  }

  if (url.origin !== SAME_ORIGIN_BASE) return HOME;
  if (AUTH_PATHS.some((path) => url.pathname.startsWith(path))) return HOME;

  return {
    pathname: url.pathname,
    search: Object.fromEntries(url.searchParams.entries()),
  };
}
