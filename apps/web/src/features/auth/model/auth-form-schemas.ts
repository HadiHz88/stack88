import { z } from 'zod';

import type { WebTranslationKey } from '$/lib/i18n';

export type AuthValidationKey = Extract<WebTranslationKey, `auth.validation.${string}`>;

export const signInFormSchema = z.object({
  email: z.email({ error: 'auth.validation.email' satisfies AuthValidationKey }),
  password: z
    .string()
    .min(1, { error: 'auth.validation.passwordRequired' satisfies AuthValidationKey }),
});

export const signUpFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { error: 'auth.validation.nameMin' satisfies AuthValidationKey }),
  email: z.email({ error: 'auth.validation.email' satisfies AuthValidationKey }),
  password: z.string().min(8, { error: 'auth.validation.passwordMin' satisfies AuthValidationKey }),
});

export const forgotPasswordFormSchema = z.object({
  email: z.email({ error: 'auth.validation.email' satisfies AuthValidationKey }),
});

export const resetPasswordFormSchema = z.object({
  newPassword: z
    .string()
    .min(8, { error: 'auth.validation.passwordMin' satisfies AuthValidationKey }),
});
