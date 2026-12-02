import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { ERROR_CODES } from '@monostack-kit/schemas';

import { ApiError } from '$/lib/api-client';

import '$/lib/i18n';

import { RouteErrorFallback, RouteNotFoundFallback } from '$/shared/components/route-fallbacks';

import { routeTree } from './routeTree.gen';

import './styles/global.css';

const AUTH_PREFIXES = ['/sign-in', '/sign-up', '/forgot-password', '/reset-password'];

function isUnauthorizedError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 401 || error.errorCode === ERROR_CODES.UNAUTHORIZED)
  );
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (!isUnauthorizedError(error)) return;

      const pathname = window.location.pathname;
      if (AUTH_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return;

      queryClient.clear();
      void router.navigate({
        to: '/sign-in',
        search: { redirect: `${pathname}${window.location.search}` },
        replace: true,
      });
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          return false;
        }
        return failureCount < 1;
      },
    },
  },
});

const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultErrorComponent: RouteErrorFallback,
  defaultNotFoundComponent: RouteNotFoundFallback,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
