import type { TFunction } from 'i18next';

import { AUTH_ERROR_KEYS, AUTH_VALIDATION_KEYS } from '$/features/auth/model/auth.constants';
import type { AuthMessageKey } from '$/features/auth/model/auth.types';

const FIELD_MESSAGE_KEYS: ReadonlySet<string> = new Set<AuthMessageKey>([
  ...AUTH_VALIDATION_KEYS,
  ...Object.values(AUTH_ERROR_KEYS),
]);

function isAuthMessageKey(message: string): message is AuthMessageKey {
  return FIELD_MESSAGE_KEYS.has(message);
}

export function fieldErrorMessage(
  t: TFunction<'auth'>,
  message: string | undefined,
): string | undefined {
  if (message === undefined) {
    return undefined;
  }

  return t(isAuthMessageKey(message) ? message : 'validation.invalid');
}
