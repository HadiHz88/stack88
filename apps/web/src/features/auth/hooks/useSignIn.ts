import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';

import { authClient } from '$/features/auth/api/auth-client';
import { useFieldErrors } from '$/features/auth/hooks/useFieldErrors';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { signInFormSchema } from '$/features/auth/model/auth.schema';
import type { SignInInput } from '$/features/auth/model/auth.types';
import { sessionQueryOptions } from '$/features/auth/queries/auth.queries';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useSignIn(redirect: string | undefined) {
  const locale = useLocale();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const form = useForm<SignInInput>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (input: SignInInput) => {
      const { error: authError } = await authClient.signIn.email(input);

      if (authError) {
        throw new AuthRequestError(authError);
      }
    },
    onSuccess: async () => {
      // Cached data belongs to the previous identity; prime the new session before navigating.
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
      email: fieldError('email'),
      password: fieldError('password'),
    },
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error, locale),
  };
}
