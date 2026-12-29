import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { authClient } from '$/features/auth/api/auth-client';
import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { MAGIC_LINK_ERROR_PATH } from '$/features/auth/model/auth.constants';
import { passwordlessSignUpFormSchema } from '$/features/auth/model/auth.schema';
import type { PasswordlessSignUpInput } from '$/features/auth/model/auth.types';
import { authErrorMessage, throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';
import { signInCallbacks } from '$/features/auth/utils/sign-in-callbacks.utils';
import { useLocale } from '$/shared/hooks/useLocale';

// Code and link sign-ins create the account when the address is new, keeping the name given here.
export function usePasswordlessSignUp(
  redirect: string | undefined,
  method: 'email-code' | 'magic-link',
) {
  const locale = useLocale();
  const form = useForm<PasswordlessSignUpInput>({
    resolver: zodResolver(passwordlessSignUpFormSchema),
    defaultValues: { name: '', email: '' },
  });

  const { mutate, isPending, isSuccess, error, variables, reset } = useMutation({
    mutationFn: async (input: PasswordlessSignUpInput) => {
      const { error: authError } =
        method === 'email-code'
          ? await authClient.emailOtp.sendVerificationOtp({ email: input.email, type: 'sign-in' })
          : await authClient.signIn.magicLink({
              ...input,
              ...signInCallbacks(redirect, globalThis.location.origin, MAGIC_LINK_ERROR_PATH),
            });

      throwIfAuthError(authError);
    },
  });

  const fieldError = useAuthFieldErrors(form);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: {
      name: fieldError('name'),
      email: fieldError('email'),
    },
    isPending,
    sent: isSuccess ? variables : null,
    errorMessage: error === null ? null : authErrorMessage(error, locale),
    changeEmail: reset,
  };
}
