import { ApiError } from '@stack88/contracts/client';

// The API already translates its errors into the request's language; anything else (a network
// failure, a response the client could not read, a bug) gets the caller's generic copy.
export function apiErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError && error.sentByApi ? error.message : fallback;
}
