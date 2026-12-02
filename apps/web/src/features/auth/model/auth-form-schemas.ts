import type { ParseKeys } from 'i18next';
import { z } from 'zod';

export type AuthValidationKey = Extract<ParseKeys<'auth'>, `validation.${string}`>;

export const signInFormSchema = z.object({
  email: z.email({ error: 'validation.email' satisfies AuthValidationKey }),
  password: z.string().min(1, { error: 'validation.passwordRequired' satisfies AuthValidationKey }),
});

export const signUpFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: 'validation.nameMin' satisfies AuthValidationKey }),
  email: z.email({ error: 'validation.email' satisfies AuthValidationKey }),
  password: z.string().min(8, { error: 'validation.passwordMin' satisfies AuthValidationKey }),
});

export const forgotPasswordFormSchema = z.object({
  email: z.email({ error: 'validation.email' satisfies AuthValidationKey }),
});

export const resetPasswordFormSchema = z.object({
  newPassword: z.string().min(8, { error: 'validation.passwordMin' satisfies AuthValidationKey }),
});
