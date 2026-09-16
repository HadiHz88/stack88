const GENERIC_MESSAGE = 'Something went wrong. Please try again.';
const NETWORK_MESSAGE = 'The server could not be reached. Check your connection and try again.';
const SERVER_MESSAGE = 'The service is momentarily unavailable. Please try again shortly.';

type FetchLikeError = {
  status?: unknown;
  statusText?: unknown;
  message?: unknown;
};

export function authErrorMessage(error: unknown): string {
  if (error instanceof TypeError) return NETWORK_MESSAGE;

  const { status, statusText, message } = (error ?? {}) as FetchLikeError;

  if (status === 0 || statusText === 'Fetch Error') return NETWORK_MESSAGE;
  if (typeof status === 'number' && status >= 500) return SERVER_MESSAGE;
  if (typeof message === 'string' && message.trim().length > 0) return message;

  return GENERIC_MESSAGE;
}
