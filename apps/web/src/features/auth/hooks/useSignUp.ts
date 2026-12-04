import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { authClient } from '$/features/auth/api/auth-client';
import { signUpFormSchema } from '$/features/auth/model/auth.schema';
import type { SignUpInput } from '$/features/auth/model/auth.types';
import { sessionQueryOptions } from '$/features/auth/queries/auth.queries';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';

export function useSignUp(redirect: string | undefined) {
  const { t } = useTranslation('auth');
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
        throw new Error(authErrorMessage(authError));
      }
    },
    onSuccess: async () => {
      queryClient.removeQueries();
      await queryClient.query({ ...sessionQueryOptions, staleTime: 0 });

      const target = parseRedirectTarget(redirect);

      await navigate({ to: target.pathname, search: target.search, replace: true });
    },
  });

  const nameErrorKey = resolveAuthValidationKey(form.formState.errors.name?.message);
  const emailErrorKey = resolveAuthValidationKey(form.formState.errors.email?.message);
  const passwordErrorKey = resolveAuthValidationKey(form.formState.errors.password?.message);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: {
      name: nameErrorKey ? t(nameErrorKey) : undefined,
      email: emailErrorKey ? t(emailErrorKey) : undefined,
      password: passwordErrorKey ? t(passwordErrorKey) : undefined,
    },
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
