export const AUTH_ROUTE_PREFIXES = [
  '/sign-in',
  '/sign-up',
  '/forgot-password',
  '/reset-password',
] as const;

export const QUERY_STALE_TIME_MS = 30_000;
export const QUERY_MAX_RETRIES = 1;
export const HTTP_STATUS_UNAUTHORIZED = 401;
export const HTTP_CLIENT_ERROR_MIN = 400;
export const HTTP_CLIENT_ERROR_MAX = 500;
