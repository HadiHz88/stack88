import { z } from 'zod';

import { AUTH_VALIDATION_KEYS } from '$/features/auth/model/auth.constants';
import type { AuthValidationKey } from '$/features/auth/model/auth.types';

function isAuthValidationKey(value: unknown): value is AuthValidationKey {
  return typeof value === 'string' && AUTH_VALIDATION_KEYS.some((key) => key === value);
}

export function extractAuthFieldErrors<TField extends string>(
  error: z.ZodError,
  fields: readonly TField[],
): Partial<Record<TField, AuthValidationKey>> {
  const { fieldErrors } = z.flattenError(error);
  const record: Record<string, unknown> = fieldErrors;
  const result: Partial<Record<TField, AuthValidationKey>> = {};

  for (const field of fields) {
    const messages = record[field];
    const first: unknown = Array.isArray(messages) ? messages[0] : undefined;
    if (isAuthValidationKey(first)) {
      result[field] = first;
    }
  }

  return result;
}
