import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { authClient } from '$/features/auth/api/auth-client';
import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { RESET_PASSWORD_ERROR_FIELDS } from '$/features/auth/model/auth.constants';
import { resetPasswordFormSchema } from '$/features/auth/model/auth.schema';
import type { ResetPasswordInput } from '$/features/auth/model/auth.types';
import {
  authErrorField,
  authErrorKey,
  authErrorMessage,
} from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useResetPassword(token: string) {
  const locale = useLocale();
  const form = useForm({
    resolver: zodResolver(resetPasswordFormSchema),
    defaultValues: { newPassword: '' },
  });

  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: async (input: ResetPasswordInput) => {
      const { error: authError } = await authClient.resetPassword(input);

      if (authError) {
        throw new AuthRequestError(authError);
      }
    },
    onError: (mutationError) => {
      const field = authErrorField(mutationError, RESET_PASSWORD_ERROR_FIELDS);

      if (field !== undefined) {
        form.setError(
          field,
          { type: 'server', message: authErrorKey(mutationError) },
          { shouldFocus: true },
        );
      }
    },
  });

  const fieldError = useAuthFieldErrors(form);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate({ token, newPassword: data.newPassword })),
    fieldErrors: {
      newPassword: fieldError('newPassword'),
    },
    isPending,
    isSuccess,
    errorMessage:
      error === null || authErrorField(error, RESET_PASSWORD_ERROR_FIELDS) !== undefined
        ? null
        : authErrorMessage(error, locale),
  };
}
