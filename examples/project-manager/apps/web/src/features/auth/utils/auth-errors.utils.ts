import type { Locale } from '@project-manager/i18n';

import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import {
  AUTH_ERROR_KEYS,
  AUTH_FETCH_ERROR_TEXT,
  AUTH_HTTP_SERVER_ERROR_MIN,
  AUTH_HTTP_TOO_MANY_REQUESTS,
  SOCIAL_CANCELLED_ERRORS,
  SOCIAL_ERROR_KEYS,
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

function isSocialErrorCode(code: string): code is keyof typeof SOCIAL_ERROR_KEYS {
  return Object.hasOwn(SOCIAL_ERROR_KEYS, code);
}

export function throwIfAuthError(
  error: AuthErrorPayload | null | undefined,
): asserts error is null | undefined {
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

// For the `?error=` a social provider, or the API after them, sends back.
export function socialErrorKey(error: string | undefined): AuthMessageKey | undefined {
  if (error === undefined || SOCIAL_CANCELLED_ERRORS.includes(error)) {
    return undefined;
  }

  return isSocialErrorCode(error) ? SOCIAL_ERROR_KEYS[error] : 'errors.socialFailed';
}

export function authErrorField<TField extends string>(
  error: unknown,
  fields: Readonly<Record<string, TField>>,
): TField | undefined {
  const code = readErrorProperty(error, 'code');

  return typeof code === 'string' && Object.hasOwn(fields, code) ? fields[code] : undefined;
}

function isNetworkFailure(error: unknown): boolean {
  return (
    error instanceof TypeError ||
    readErrorProperty(error, 'status') === 0 ||
    readErrorProperty(error, 'statusText') === AUTH_FETCH_ERROR_TEXT
  );
}

export function authErrorMessage(error: unknown, locale?: Locale): string {
  const status = readErrorProperty(error, 'status');
  const key = authErrorKey(error);

  if (isNetworkFailure(error)) {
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

  // better-auth's own text, for a code with no copy yet. Other errors carry developer text.
  const serverMessage = error instanceof AuthRequestError ? error.serverMessage?.trim() : undefined;

  if (serverMessage !== undefined && serverMessage.length > 0) {
    return serverMessage;
  }

  return i18n.t('errors.unexpected', { lng: locale });
}
