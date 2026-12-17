import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { isAuthPath } from '$/lib/router.utils';

import { QUERY_STALE_TIME_MS } from './query-client.constants';
import { isUnauthorizedError, shouldRetryQuery } from './query-client.utils';

export function createAppQueryClient(onUnauthorized: (redirect: string) => void): QueryClient {
  const onError = (error: unknown) => {
    if (!isUnauthorizedError(error)) {
      return;
    }

    const { pathname, search } = window.location;
    if (isAuthPath(pathname)) {
      return;
    }

    queryClient.clear();
    onUnauthorized(`${pathname}${search}`);
  };

  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: QUERY_STALE_TIME_MS,
        retry: shouldRetryQuery,
      },
    },
  });

  return queryClient;
}
