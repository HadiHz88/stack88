import type { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';

import { subscribeLocale } from '$/lib/i18n/i18n';
import { ROUTER_DEFAULT_PENDING_MS } from '$/lib/router.constants';
import { LoadingScreen } from '$/shared/components/LoadingScreen';
import { RouteErrorFallback } from '$/shared/components/RouteErrorFallback';
import { RouteNotFoundFallback } from '$/shared/components/RouteNotFoundFallback';

import { routeTree } from './routeTree.gen';

export function createAppRouter(queryClient: QueryClient) {
  const router = createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: 'intent',
    scrollRestoration: true,
    defaultPendingMs: ROUTER_DEFAULT_PENDING_MS,
    defaultPendingComponent: LoadingScreen,
    defaultErrorComponent: RouteErrorFallback,
    // An error a boundary caught never reaches `window`, where error trackers listen.
    defaultOnCatch: (error) => {
      window.reportError(error);
    },
    defaultNotFoundComponent: RouteNotFoundFallback,
  });
  // Titles come from each route's head(), which runs only when a route loads.
  subscribeLocale(() => void router.invalidate());

  return router;
}

declare module '@tanstack/react-router' {
  // Declaration merging requires `interface` for TanStack Router registration.
  // oxlint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
