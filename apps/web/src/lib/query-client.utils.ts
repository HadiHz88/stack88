import type { FetchQueryOptions, QueryClient, QueryKey } from '@tanstack/react-query';
import { notFound } from '@tanstack/react-router';

import { ApiError } from '@stack88/contracts/client';
import { ERROR_CODES } from '@stack88/schemas';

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

// A malformed id in the address is as missing as an unknown one, but the API answers it with a 400.
function isMissingError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.errorCode === ERROR_CODES.NOT_FOUND || error.errorCode === ERROR_CODES.VALIDATION_FAILED)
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

export async function queryOrNotFound<TQueryFnData, TError, TData, TQueryKey extends QueryKey>(
  queryClient: QueryClient,
  options: FetchQueryOptions<TQueryFnData, TError, TData, TQueryKey>,
): Promise<TData> {
  try {
    return await queryClient.query(options);
  } catch (error) {
    if (isMissingError(error)) {
      // TanStack Router shows its not-found page by throwing a NotFoundError object.
      // oxlint-disable-next-line @typescript-eslint/only-throw-error
      throw notFound();
    }
    throw error;
  }
}
