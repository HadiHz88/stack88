import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { authClient } from '$/features/auth/api/auth-client';
import { forgotPasswordFormSchema } from '$/features/auth/model/auth.schema';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';

export function useForgotPassword() {
  const { t } = useTranslation('auth');
  const form = useForm({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '' },
  });

  const { mutate, isPending, isSuccess, error, variables } = useMutation({
    mutationFn: async (email: string) => {
      const { error: authError } = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (authError) {
        throw new Error(authErrorMessage(authError));
      }
    },
  });

  const emailErrorKey = resolveAuthValidationKey(form.formState.errors.email?.message);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data.email)),
    fieldErrors: {
      email: emailErrorKey ? t(emailErrorKey) : undefined,
    },
    isPending,
    isSuccess,
    submittedEmail: variables ?? '',
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
