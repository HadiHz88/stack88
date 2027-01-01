import { ApiError } from '@project-manager/contracts/client';
import { ERROR_CODES } from '@project-manager/schemas';

// The API already translates its errors into the request's language; anything else (a network
// failure, a response the client could not read, a bug) gets the caller's generic copy.
export function apiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError && error.sentByApi ? error.message : fallback;
}

// A malformed id in the address is as missing as an unknown one, but the API answers it with a 400.
export function isMissingError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.errorCode === ERROR_CODES.NOT_FOUND || error.errorCode === ERROR_CODES.VALIDATION_FAILED)
  );
}

// Read by shape: sign-in calls fail with an error class of `features/auth`, not with `ApiError`.
export function errorRequestId(error: unknown): string | undefined {
  return error instanceof Error && 'requestId' in error && typeof error.requestId === 'string'
    ? error.requestId
    : undefined;
}
