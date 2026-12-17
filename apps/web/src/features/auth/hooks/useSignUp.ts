import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';

import { authClient } from '$/features/auth/api/auth-client';
import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { useCompleteSignIn } from '$/features/auth/hooks/useCompleteSignIn';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { SIGN_UP_ERROR_FIELDS } from '$/features/auth/model/auth.constants';
import { signUpFormSchema } from '$/features/auth/model/auth.schema';
import type { SignUpInput } from '$/features/auth/model/auth.types';
import {
  authErrorField,
  authErrorKey,
  authErrorMessage,
} from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useSignUp(redirect: string | undefined) {
  const locale = useLocale();
  const navigate = useNavigate();
  const completeSignIn = useCompleteSignIn(redirect);
  const form = useForm<SignUpInput>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (input: SignUpInput) => {
      const { data, error: authError } = await authClient.signUp.email(input);

      if (authError) {
        throw new AuthRequestError(authError);
      }

      return data;
    },
    onError: (mutationError) => {
      const field = authErrorField(mutationError, SIGN_UP_ERROR_FIELDS);

      if (field !== undefined) {
        form.setError(
          field,
          { type: 'server', message: authErrorKey(mutationError) },
          { shouldFocus: true },
        );
      }
    },
    // No token means the API requires a confirmed email before the first session.
    onSuccess: async (data, input) => {
      if (data.token === null) {
        await navigate({ to: '/verify-email', search: { email: input.email, redirect } });
        return;
      }

      await completeSignIn();
    },
  });

  const fieldError = useAuthFieldErrors(form);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: {
      name: fieldError('name'),
      email: fieldError('email'),
      password: fieldError('password'),
    },
    isPending,
    errorMessage:
      error === null || authErrorField(error, SIGN_UP_ERROR_FIELDS) !== undefined
        ? null
        : authErrorMessage(error, locale),
  };
}
