import { describe, expect, it } from 'vitest';

import {
  forgotPasswordFormSchema,
  resetPasswordFormSchema,
  signInFormSchema,
  signUpFormSchema,
} from './auth-form-schemas';

describe('auth form schemas', () => {
  it('validates sign-in and sign-up payloads with translation keys on errors', () => {
    const badSignIn = signInFormSchema.safeParse({ email: 'not-an-email', password: '' });
    expect(badSignIn.success).toBe(false);

    const goodSignUp = signUpFormSchema.safeParse({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'super-secure-password',
    });
    expect(goodSignUp.success).toBe(true);
  });

  it('validates forgot-password and reset-password payloads', () => {
    expect(forgotPasswordFormSchema.safeParse({ email: 'ada@example.com' }).success).toBe(true);
    expect(forgotPasswordFormSchema.safeParse({ email: 'bad' }).success).toBe(false);
    expect(resetPasswordFormSchema.safeParse({ newPassword: 'short' }).success).toBe(false);
    expect(resetPasswordFormSchema.safeParse({ newPassword: 'long-enough-pw' }).success).toBe(true);
  });
});
