import { queryOptions } from '@tanstack/react-query';

import { authClient, type AuthSession } from '$/features/auth/api/auth-client';
import { AUTH_QUERY_KEYS, AUTH_SESSION_STALE_TIME_MS } from '$/features/auth/model/auth.constants';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';

// `null` is the signed-out state, not a failure.
export const sessionQueryOptions = queryOptions({
  queryKey: AUTH_QUERY_KEYS.SESSION,
  queryFn: async (): Promise<AuthSession | null> => {
    const { data, error } = await authClient.getSession();

    if (error) {
      throw new Error(authErrorMessage(error));
    }

    return data;
  },
  staleTime: AUTH_SESSION_STALE_TIME_MS,
  retry: false,
});
