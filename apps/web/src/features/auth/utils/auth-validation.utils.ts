import { AUTH_VALIDATION_KEYS } from '$/features/auth/model/auth.constants';
import type { AuthValidationKey } from '$/features/auth/model/auth.types';

export function resolveAuthValidationKey(message: unknown): AuthValidationKey | undefined {
  if (typeof message !== 'string') {
    return undefined;
  }

  return AUTH_VALIDATION_KEYS.find((key) => key === message);
}
