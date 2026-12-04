import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { authClient } from '$/features/auth/api/auth-client';
import { resetPasswordFormSchema } from '$/features/auth/model/auth.schema';
import type { ResetPasswordInput } from '$/features/auth/model/auth.types';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';

export function useResetPassword(token: string) {
  const { t } = useTranslation('auth');
  const form = useForm({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { newPassword: '' },
  });

  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: async (input: ResetPasswordInput) => {
      const { error: authError } = await authClient.resetPassword(input);

      if (authError) {
        throw new Error(authErrorMessage(authError));
      }
    },
  });

  const passwordErrorKey = resolveAuthValidationKey(form.formState.errors.newPassword?.message);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate({ token, newPassword: data.newPassword })),
    fieldErrors: {
      newPassword: passwordErrorKey ? t(passwordErrorKey) : undefined,
    },
    isPending,
    isSuccess,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
