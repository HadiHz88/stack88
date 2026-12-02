import {
  AUTH_FETCH_ERROR_TEXT,
  AUTH_HTTP_SERVER_ERROR_MIN,
} from '$/features/auth/model/auth.constants';
import { i18n } from '$/lib/i18n/i18n';

function readErrorProperty(error: unknown, key: string): unknown {
  if (typeof error !== 'object' || error === null || !(key in error)) {
    return undefined;
  }

  return Reflect.get(error, key);
}

export function authErrorMessage(error: unknown): string {
  if (error instanceof TypeError) {
    return i18n.t('errors.network');
  }

  const status = readErrorProperty(error, 'status');
  const statusText = readErrorProperty(error, 'statusText');
  const message = readErrorProperty(error, 'message');

  if (status === 0 || statusText === AUTH_FETCH_ERROR_TEXT) {
    return i18n.t('errors.network');
  }

  if (typeof status === 'number' && status >= AUTH_HTTP_SERVER_ERROR_MIN) {
    return i18n.t('errors.serviceUnavailable');
  }

  if (typeof message === 'string' && message.trim().length > 0) {
    return message;
  }

  return i18n.t('errors.unexpected');
}
