import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';

import { authClient } from '$/features/auth/api/auth-client';
import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { useCompleteSignIn } from '$/features/auth/hooks/useCompleteSignIn';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { signInFormSchema } from '$/features/auth/model/auth.schema';
import type { SignInInput } from '$/features/auth/model/auth.types';
import {
  authErrorCode,
  authErrorMessage,
  requiresTwoFactor,
} from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useSignIn(redirect: string | undefined) {
  const locale = useLocale();
  const navigate = useNavigate();
  const completeSignIn = useCompleteSignIn(redirect);
  const form = useForm<SignInInput>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (input: SignInInput) => {
      const { data, error: authError } = await authClient.signIn.email(input);

      if (authError) {
        throw new AuthRequestError(authError);
      }

      return data;
    },
    onSuccess: async (data) => {
      if (requiresTwoFactor(data)) {
        await navigate({ to: '/sign-in/two-factor', search: { redirect } });
        return;
      }

      await completeSignIn();
    },
    // The API has just mailed a fresh code to an address that still needs confirming.
    onError: async (mutationError, input) => {
      if (authErrorCode(mutationError) === 'EMAIL_NOT_VERIFIED') {
        await navigate({ to: '/verify-email', search: { email: input.email, redirect } });
      }
    },
  });

  const fieldError = useAuthFieldErrors(form);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: {
      email: fieldError('email'),
      password: fieldError('password'),
    },
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error, locale),
  };
}
