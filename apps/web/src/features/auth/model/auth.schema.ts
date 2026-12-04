import { z } from 'zod';

import { AUTH_NAME_MIN_LENGTH, AUTH_PASSWORD_MIN_LENGTH } from './auth.constants';
import type { AuthValidationKey } from './auth.types';

export const signInFormSchema = z.object({
  email: z.email({ error: 'validation.email' satisfies AuthValidationKey }),
  password: z.string().min(1, { error: 'validation.passwordRequired' satisfies AuthValidationKey }),
});

export const signUpFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(AUTH_NAME_MIN_LENGTH, { error: 'validation.nameMin' satisfies AuthValidationKey }),
  email: z.email({ error: 'validation.email' satisfies AuthValidationKey }),
  password: z
    .string()
    .min(AUTH_PASSWORD_MIN_LENGTH, { error: 'validation.passwordMin' satisfies AuthValidationKey }),
});

export const forgotPasswordFormSchema = z.object({
  email: z.email({ error: 'validation.email' satisfies AuthValidationKey }),
});

export const resetPasswordFormSchema = z.object({
  newPassword: z
    .string()
    .min(AUTH_PASSWORD_MIN_LENGTH, { error: 'validation.passwordMin' satisfies AuthValidationKey }),
});

export const updateProfileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(AUTH_NAME_MIN_LENGTH, { error: 'validation.nameMin' satisfies AuthValidationKey }),
});

export const changePasswordFormSchema = z.object({
  currentPassword: z
    .string()
    .min(1, { error: 'validation.passwordRequired' satisfies AuthValidationKey }),
  newPassword: z
    .string()
    .min(AUTH_PASSWORD_MIN_LENGTH, { error: 'validation.passwordMin' satisfies AuthValidationKey }),
});

export const authRedirectSearchSchema = z.object({
  redirect: z.string().optional().catch(undefined),
});

export const resetPasswordSearchSchema = z.object({
  token: z.string().min(1).optional().catch(undefined),
  error: z.string().optional().catch(undefined),
});
