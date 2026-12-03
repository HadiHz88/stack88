import type { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';

import { ROUTER_DEFAULT_PENDING_MS } from '$/lib/router.constants';
import { LoadingScreen } from '$/shared/components/LoadingScreen';
import { RouteErrorFallback } from '$/shared/components/RouteErrorFallback';
import { RouteNotFoundFallback } from '$/shared/components/RouteNotFoundFallback';

import { routeTree } from './routeTree.gen';

export function createAppRouter(queryClient: QueryClient) {
  return createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: 'intent',
    scrollRestoration: true,
    defaultPendingMs: ROUTER_DEFAULT_PENDING_MS,
    defaultPendingComponent: LoadingScreen,
    defaultErrorComponent: RouteErrorFallback,
    defaultNotFoundComponent: RouteNotFoundFallback,
  });
}

declare module '@tanstack/react-router' {
  // Declaration merging requires `interface` for TanStack Router registration.
  // oxlint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
