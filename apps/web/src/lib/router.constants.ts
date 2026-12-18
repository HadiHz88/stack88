export const ROUTER_DEFAULT_PENDING_MS = 300;

// Every page under `routes/_auth/`; their subpaths (`/sign-in/code`) count too.
export const AUTH_ROUTE_PATHS = [
  '/sign-in',
  '/sign-up',
  '/verify-email',
  '/forgot-password',
  '/reset-password',
] as const;
