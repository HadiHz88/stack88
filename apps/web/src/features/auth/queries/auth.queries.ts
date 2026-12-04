import { queryOptions } from '@tanstack/react-query';

import { authClient, type AuthSession } from '$/features/auth/api/auth-client';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import {
  ADMIN_USERS_LIMIT,
  AUTH_QUERY_KEYS,
  AUTH_SESSION_STALE_TIME_MS,
} from '$/features/auth/model/auth.constants';
import type { ActiveSession, AdminUser } from '$/features/auth/model/auth.types';

// `null` is the signed-out state, not a failure.
export const sessionQueryOptions = queryOptions({
  queryKey: AUTH_QUERY_KEYS.SESSION,
  queryFn: async (): Promise<AuthSession | null> => {
    const { data, error } = await authClient.getSession();

    if (error) {
      throw new AuthRequestError(error);
    }

    return data;
  },
  staleTime: AUTH_SESSION_STALE_TIME_MS,
  retry: false,
});

export const sessionsQueryOptions = queryOptions({
  queryKey: AUTH_QUERY_KEYS.SESSIONS,
  queryFn: async (): Promise<ActiveSession[]> => {
    const { data, error } = await authClient.listSessions();

    if (error) {
      throw new AuthRequestError(error);
    }

    return data;
  },
});

export const adminUsersQueryOptions = queryOptions({
  queryKey: AUTH_QUERY_KEYS.ADMIN_USERS,
  queryFn: async (): Promise<AdminUser[]> => {
    const { data, error } = await authClient.admin.listUsers({
      query: { limit: ADMIN_USERS_LIMIT, sortBy: 'createdAt', sortDirection: 'desc' },
    });

    if (error) {
      throw new AuthRequestError(error);
    }

    return data.users;
  },
});
