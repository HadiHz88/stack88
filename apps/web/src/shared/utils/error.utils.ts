import { ApiError } from '@stack88/contracts/client';
import { ERROR_CODES } from '@stack88/schemas';

import { ForbiddenError } from '$/lib/forbidden.error';

// The API already translates its errors into the request's language; anything else (a network
// failure, a response the client could not read, a bug) gets the caller's generic copy.
export function apiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError && error.sentByApi ? error.message : fallback;
}

// A page's own guard refused, or the API did.
export function isForbiddenError(error: unknown): boolean {
  return (
    error instanceof ForbiddenError ||
    (error instanceof ApiError && error.errorCode === ERROR_CODES.FORBIDDEN)
  );
}

// Read by shape: sign-in calls fail with an error class of `features/auth`, not with `ApiError`.
export function errorRequestId(error: unknown): string | undefined {
  return error instanceof Error && 'requestId' in error && typeof error.requestId === 'string'
    ? error.requestId
    : undefined;
}
