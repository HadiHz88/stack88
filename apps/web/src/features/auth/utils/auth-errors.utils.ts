import type { Locale } from '@stack88/i18n';

import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import {
  AUTH_ERROR_KEYS,
  AUTH_FETCH_ERROR_TEXT,
  AUTH_HTTP_SERVER_ERROR_MIN,
  AUTH_HTTP_TOO_MANY_REQUESTS,
} from '$/features/auth/model/auth.constants';
import type { AuthErrorPayload, AuthMessageKey } from '$/features/auth/model/auth.types';
import { i18n } from '$/lib/i18n/i18n';

function readErrorProperty(error: unknown, key: string): unknown {
  if (typeof error !== 'object' || error === null || !(key in error)) {
    return undefined;
  }

  return Reflect.get(error, key);
}

function isKnownCode(code: unknown): code is keyof typeof AUTH_ERROR_KEYS {
  return typeof code === 'string' && Object.hasOwn(AUTH_ERROR_KEYS, code);
}

export function throwIfAuthError(error: AuthErrorPayload | null | undefined): void {
  if (error) {
    throw new AuthRequestError(error);
  }
}

export function authErrorCode(error: unknown): string | undefined {
  const code = readErrorProperty(error, 'code');

  return typeof code === 'string' ? code : undefined;
}

export function requiresTwoFactor(data: unknown): boolean {
  return readErrorProperty(data, 'twoFactorRedirect') === true;
}

export function authErrorKey(error: unknown): AuthMessageKey | undefined {
  const code = readErrorProperty(error, 'code');

  return isKnownCode(code) ? AUTH_ERROR_KEYS[code] : undefined;
}

export function authErrorField<TField extends string>(
  error: unknown,
  fields: Readonly<Record<string, TField>>,
): TField | undefined {
  const code = readErrorProperty(error, 'code');

  return typeof code === 'string' && Object.hasOwn(fields, code) ? fields[code] : undefined;
}

export function authErrorMessage(error: unknown, locale?: Locale): string {
  if (error instanceof TypeError) {
    return i18n.t('errors.network', { lng: locale });
  }

  const status = readErrorProperty(error, 'status');
  const statusText = readErrorProperty(error, 'statusText');
  const message = readErrorProperty(error, 'message');
  const key = authErrorKey(error);

  if (status === 0 || statusText === AUTH_FETCH_ERROR_TEXT) {
    return i18n.t('errors.network', { lng: locale });
  }

  if (key !== undefined) {
    return i18n.t(key, { ns: 'auth', lng: locale });
  }

  if (status === AUTH_HTTP_TOO_MANY_REQUESTS) {
    return i18n.t('errors.tooManyRequests', { lng: locale });
  }

  if (typeof status === 'number' && status >= AUTH_HTTP_SERVER_ERROR_MIN) {
    return i18n.t('errors.serviceUnavailable', { lng: locale });
  }

  if (typeof message === 'string' && message.trim().length > 0) {
    return message;
  }

  return i18n.t('errors.unexpected', { lng: locale });
}
