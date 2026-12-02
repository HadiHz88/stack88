import type { z } from 'zod';

import { AUTH_VALIDATION_KEYS } from '@/features/auth/model/auth.constants';
import type { AuthValidationKey } from '@/features/auth/model/auth.types';

export function getFirstValidationKey(error: z.ZodError): AuthValidationKey | undefined {
  const firstMessage = error.issues[0]?.message;
  return AUTH_VALIDATION_KEYS.find((key) => key === firstMessage);
}
