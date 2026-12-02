import type { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';

import { RouteErrorFallback } from '$/shared/components/RouteErrorFallback';
import { RouteNotFoundFallback } from '$/shared/components/RouteNotFoundFallback';

import { routeTree } from './routeTree.gen';

export function createAppRouter(queryClient: QueryClient) {
  return createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: 'intent',
    scrollRestoration: true,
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
