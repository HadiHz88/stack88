import { QueryCache, QueryClient } from '@tanstack/react-query';

import { AUTH_ROUTE_PREFIXES, QUERY_STALE_TIME_MS } from './query-client.constants';
import { isUnauthorizedError, shouldRetryQuery } from './query-client.utils';

export function createAppQueryClient(onUnauthorized: (redirect: string) => void): QueryClient {
  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        if (!isUnauthorizedError(error)) {
          return;
        }

        const { pathname, search } = window.location;
        if (AUTH_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
          return;
        }

        queryClient.clear();
        onUnauthorized(`${pathname}${search}`);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME_MS,
        retry: shouldRetryQuery,
      },
    },
  });

  return queryClient;
}
