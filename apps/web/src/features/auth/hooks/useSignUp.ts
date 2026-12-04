import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';

import { authClient } from '$/features/auth/api/auth-client';
import { useFieldErrors } from '$/features/auth/hooks/useFieldErrors';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { SIGN_UP_ERROR_FIELDS } from '$/features/auth/model/auth.constants';
import { signUpFormSchema } from '$/features/auth/model/auth.schema';
import type { SignUpInput } from '$/features/auth/model/auth.types';
import { sessionQueryOptions } from '$/features/auth/queries/auth.queries';
import {
  authErrorField,
  authErrorKey,
  authErrorMessage,
} from '$/features/auth/utils/auth-errors.utils';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useSignUp(redirect: string | undefined) {
  const locale = useLocale();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<SignUpInput>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (input: SignUpInput) => {
      const { error: authError } = await authClient.signUp.email(input);

      if (authError) {
        throw new AuthRequestError(authError);
      }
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
    onSuccess: async () => {
      queryClient.removeQueries();
      await queryClient.query({ ...sessionQueryOptions, staleTime: 0 });

      const target = parseRedirectTarget(redirect);

      await navigate({ to: target.pathname, search: target.search, replace: true });
    },
  });

  const fieldError = useFieldErrors(form);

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
