import { queryOptions } from '@tanstack/react-query';

import { REQUEST_ID_HEADER, type AuthConfig } from '@project-manager/schemas';

import { authClient, type AuthSession } from '$/features/auth/api/auth-client';
import { getAuthConfig } from '$/features/auth/api/auth-config.api';
import { AUTH_QUERY_KEYS, AUTH_SESSION_STALE_TIME_MS } from '$/features/auth/model/auth.constants';
import type { ActiveSession, LinkedAccount, UserPasskey } from '$/features/auth/model/auth.types';
import { throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';

// `null` is the signed-out state, not a failure.
export const sessionQueryOptions = queryOptions({
  queryKey: AUTH_QUERY_KEYS.SESSION,
  queryFn: async (): Promise<AuthSession | null> => {
    let requestId: string | undefined;
    const { data, error } = await authClient.getSession({
      fetchOptions: {
        onError: ({ response }) => {
          requestId = response.headers.get(REQUEST_ID_HEADER) ?? undefined;
        },
      },
    });

    throwIfAuthError(error && { ...error, requestId });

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

    throwIfAuthError(error);

    return data;
  },
});

export const accountsQueryOptions = queryOptions({
  queryKey: AUTH_QUERY_KEYS.ACCOUNTS,
  queryFn: async (): Promise<LinkedAccount[]> => {
    const { data, error } = await authClient.listAccounts();

    throwIfAuthError(error);

    return data;
  },
});

export const passkeysQueryOptions = queryOptions({
  queryKey: AUTH_QUERY_KEYS.PASSKEYS,
  queryFn: async (): Promise<UserPasskey[]> => {
    const { data, error } = await authClient.passkey.listUserPasskeys();

    throwIfAuthError(error);

    return data;
  },
});
