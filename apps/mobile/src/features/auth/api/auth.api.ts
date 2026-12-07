import { EMAIL_NOT_VERIFIED_CODE } from '@/features/auth/model/auth.constants';
import { signInSchema, signUpSchema } from '@/features/auth/model/auth.schema';
import type { AuthSubmitResult } from '@/features/auth/model/auth.types';
import { getFirstValidationKey } from '@/features/auth/utils/auth-validation.utils';
import { authClient } from '@/lib/auth-client';

// The app has no screens for emailed codes or two-step verification yet, so it points to the web.
export async function signInWithPassword(input: {
  email: string;
  password: string;
}): Promise<AuthSubmitResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return { messageKey: getFirstValidationKey(parsed.error) };
  }

  const { data, error } = await authClient.signIn.email(parsed.data);
  if (error) {
    return error.code === EMAIL_NOT_VERIFIED_CODE
      ? { messageKey: 'mobileApp.confirmEmailOnWeb' }
      : { message: error.message };
  }

  return 'twoFactorRedirect' in data ? { messageKey: 'mobileApp.twoFactorUnsupported' } : {};
}

export async function signUpWithPassword(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthSubmitResult> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return { messageKey: getFirstValidationKey(parsed.error) };
  }

  const { data, error } = await authClient.signUp.email(parsed.data);
  if (error) {
    return { message: error.message };
  }

  // No token: the API wants the email confirmed before the first session.
  return data.token === null ? { messageKey: 'mobileApp.confirmEmailOnWeb' } : {};
}
