import type { FetchQueryOptions, QueryClient, QueryKey } from '@tanstack/react-query';

import { ApiError } from '@project-manager/contracts/client';
import { ERROR_CODES } from '@project-manager/schemas';

import {
  HTTP_CLIENT_ERROR_MAX,
  HTTP_CLIENT_ERROR_MIN,
  HTTP_STATUS_UNAUTHORIZED,
  QUERY_MAX_RETRIES,
} from './query-client.constants';

export function isUnauthorizedError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === HTTP_STATUS_UNAUTHORIZED || error.errorCode === ERROR_CODES.UNAUTHORIZED)
  );
}

export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (
    error instanceof ApiError &&
    error.status >= HTTP_CLIENT_ERROR_MIN &&
    error.status < HTTP_CLIENT_ERROR_MAX
  ) {
    return false;
  }
  return failureCount < QUERY_MAX_RETRIES;
}

export async function prefetchQueryQuietly<TQueryFnData, TError, TData, TQueryKey extends QueryKey>(
  queryClient: QueryClient,
  options: FetchQueryOptions<TQueryFnData, TError, TData, TQueryKey>,
): Promise<void> {
  try {
    await queryClient.query(options);
  } catch {
    // Component-level `useQuery` renders the error UI and retries if needed.
  }
}
