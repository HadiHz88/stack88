import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import type { AuthConfig } from '@stack88/schemas';

import { authClient, type AuthSession } from '$/features/auth/api/auth-client';
import { getAuthConfig } from '$/features/auth/api/auth-config.api';
import type { AdminUsersSearch } from '$/features/auth/model/admin-users.types';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { AUTH_QUERY_KEYS, AUTH_SESSION_STALE_TIME_MS } from '$/features/auth/model/auth.constants';
import type { ActiveSession, AdminUsersPage, UserPasskey } from '$/features/auth/model/auth.types';
import { adminUsersListQuery } from '$/features/auth/utils/admin-users.utils';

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

// The methods change only when the API restarts with a new AUTH_METHODS.
export const authConfigQueryOptions = queryOptions({
  queryKey: AUTH_QUERY_KEYS.CONFIG,
  queryFn: ({ signal }): Promise<AuthConfig> => getAuthConfig(signal),
  staleTime: Number.POSITIVE_INFINITY,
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

export const passkeysQueryOptions = queryOptions({
  queryKey: AUTH_QUERY_KEYS.PASSKEYS,
  queryFn: async (): Promise<UserPasskey[]> => {
    const { data, error } = await authClient.passkey.listUserPasskeys();

    if (error) {
      throw new AuthRequestError(error);
    }

    return data;
  },
});

// The previous page stays on screen while the next one loads, so paging does not flash a spinner.
export function adminUsersQueryOptions(search: AdminUsersSearch) {
  return queryOptions({
    queryKey: [...AUTH_QUERY_KEYS.ADMIN_USERS, search],
    queryFn: async (): Promise<AdminUsersPage> => {
      const { data, error } = await authClient.admin.listUsers({
        query: adminUsersListQuery(search),
      });

      if (error) {
        throw new AuthRequestError(error);
      }

      return { users: data.users, total: data.total };
    },
    placeholderData: keepPreviousData,
  });
}
