import {
  AUTH_ERROR_KEYS,
  AUTH_HTTP_SERVER_ERROR_MIN,
  AUTH_HTTP_TOO_MANY_REQUESTS,
} from '@/features/auth/model/auth.constants';
import type { AuthMessageKey } from '@/features/auth/model/auth.types';

function readErrorProperty(error: unknown, key: string): unknown {
  return typeof error === 'object' && error !== null ? Reflect.get(error, key) : undefined;
}

function isKnownCode(code: unknown): code is keyof typeof AUTH_ERROR_KEYS {
  return typeof code === 'string' && Object.hasOwn(AUTH_ERROR_KEYS, code);
}

export function authErrorKey(error: unknown): AuthMessageKey {
  // What `fetch` throws when the API cannot be reached.
  if (error instanceof TypeError) {
    return 'common:errors.network';
  }

  const code = readErrorProperty(error, 'code');
  const status = readErrorProperty(error, 'status');

  if (isKnownCode(code)) {
    return AUTH_ERROR_KEYS[code];
  }

  if (status === AUTH_HTTP_TOO_MANY_REQUESTS) {
    return 'common:errors.tooManyRequests';
  }

  if (typeof status === 'number' && status >= AUTH_HTTP_SERVER_ERROR_MIN) {
    return 'common:errors.serviceUnavailable';
  }

  return 'common:errors.unexpected';
}
