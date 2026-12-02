import { signInSchema, signUpSchema } from '@/features/auth/model/auth.schema';
import type { AuthMode, AuthValidationKey } from '@/features/auth/model/auth.types';
import { getFirstValidationKey } from '@/features/auth/utils/auth-validation.utils';
import { authClient } from '@/lib/auth-client';

export async function submitAuthCredentials(
  mode: AuthMode,
  input: { name: string; email: string; password: string },
): Promise<{ validationKey?: AuthValidationKey; message?: string }> {
  if (mode === 'sign-in') {
    const parsed = signInSchema.safeParse({ email: input.email, password: input.password });
    if (!parsed.success) {
      return { validationKey: getFirstValidationKey(parsed.error) };
    }

    const { error } = await authClient.signIn.email(parsed.data);
    return error ? { message: error.message } : {};
  }

  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return { validationKey: getFirstValidationKey(parsed.error) };
  }

  const { error } = await authClient.signUp.email(parsed.data);
  return error ? { message: error.message } : {};
}
