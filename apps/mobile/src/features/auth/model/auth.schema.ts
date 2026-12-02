import { z } from 'zod';

import { AUTH_NAME_MIN_LENGTH, AUTH_PASSWORD_MIN_LENGTH } from './auth.constants';
import type { AuthValidationKey } from './auth.types';

export const signInSchema = z.object({
  email: z.email({ error: 'validation.email' satisfies AuthValidationKey }),
  password: z.string().min(1, { error: 'validation.passwordRequired' satisfies AuthValidationKey }),
});

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(AUTH_NAME_MIN_LENGTH, { error: 'validation.nameMin' satisfies AuthValidationKey }),
  email: z.email({ error: 'validation.email' satisfies AuthValidationKey }),
  password: z
    .string()
    .min(AUTH_PASSWORD_MIN_LENGTH, { error: 'validation.passwordMin' satisfies AuthValidationKey }),
});
