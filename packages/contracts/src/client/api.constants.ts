export const HTTP_STATUS_NO_CONTENT = 204;

export const API_TIMEOUT_MS = 30_000;

export const API_ERROR_NAMES = {
  HTTP: 'HttpError',
  NETWORK: 'NetworkError',
  TIMEOUT: 'Timeout',
  INVALID_RESPONSE: 'InvalidResponse',
} as const;
