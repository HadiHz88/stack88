import { z } from 'zod';

import {
  AUTH_CODE_PATTERN,
  AUTH_NAME_MIN_LENGTH,
  AUTH_PASSKEY_NAME_MAX_LENGTH,
  AUTH_PASSWORD_MIN_LENGTH,
} from './auth.constants';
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

export const passwordlessSignUpFormSchema = signUpFormSchema.pick({ name: true, email: true });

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

export const emailFormSchema = z.object({
  email: z.email({ error: 'validation.email' satisfies AuthValidationKey }),
});

export const codeFormSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(AUTH_CODE_PATTERN, { error: 'validation.code' satisfies AuthValidationKey }),
});

// Backup codes are not six digits, so the challenge form only asks for something.
export const twoFactorFormSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, { error: 'validation.codeRequired' satisfies AuthValidationKey }),
  trustDevice: z.boolean(),
});

export const passwordConfirmFormSchema = z.object({
  password: z.string().min(1, { error: 'validation.passwordRequired' satisfies AuthValidationKey }),
});

export const passkeyNameFormSchema = z.object({
  name: z.string().trim().max(AUTH_PASSKEY_NAME_MAX_LENGTH),
});

export const authRedirectSearchSchema = z.object({
  redirect: z.string().optional().catch(undefined),
});

export const verifyEmailSearchSchema = z.object({
  email: z.email().optional().catch(undefined),
});

export const magicLinkSearchSchema = z.object({
  error: z.string().optional().catch(undefined),
});

export const resetPasswordSearchSchema = z.object({
  token: z.string().min(1).optional().catch(undefined),
  error: z.string().optional().catch(undefined),
});
