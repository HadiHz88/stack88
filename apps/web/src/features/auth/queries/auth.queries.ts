import { queryOptions } from '@tanstack/react-query';

import type { AuthConfig } from '@stack88/schemas';

import { authClient, type AuthSession } from '$/features/auth/api/auth-client';
import { getAuthConfig } from '$/features/auth/api/auth-config.api';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { AUTH_QUERY_KEYS, AUTH_SESSION_STALE_TIME_MS } from '$/features/auth/model/auth.constants';
import type { ActiveSession, UserPasskey } from '$/features/auth/model/auth.types';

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
