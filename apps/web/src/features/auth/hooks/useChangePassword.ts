import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { toast } from '@stack88/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { useAuthFieldErrors } from '$/features/auth/hooks/useAuthFieldErrors';
import { CHANGE_PASSWORD_ERROR_FIELDS } from '$/features/auth/model/auth.constants';
import { changePasswordFormSchema } from '$/features/auth/model/auth.schema';
import type { ChangePasswordInput } from '$/features/auth/model/auth.types';
import {
  authErrorField,
  authErrorKey,
  authErrorMessage,
  throwIfAuthError,
} from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useChangePassword() {
  const locale = useLocale();
  const { t } = useTranslation('auth');
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (input: ChangePasswordInput) => {
      const { error: authError } = await authClient.changePassword({
        currentPassword: input.currentPassword,
        newPassword: input.newPassword,
        revokeOtherSessions: false,
      });

      throwIfAuthError(authError);
    },
    onError: (mutationError) => {
      const field = authErrorField(mutationError, CHANGE_PASSWORD_ERROR_FIELDS);

      if (field !== undefined) {
        form.setError(
          field,
          { type: 'server', message: authErrorKey(mutationError) },
          { shouldFocus: true },
        );
      }
    },
    onSuccess: () => {
      // The React Compiler does not call `register` again, so the reset keeps the registered inputs.
      form.reset(undefined, { keepFieldsRef: true });
      toast.success(t('account.password.saved'));
    },
  });

  const fieldError = useAuthFieldErrors(form);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: {
      currentPassword: fieldError('currentPassword'),
      newPassword: fieldError('newPassword'),
    },
    isPending,
    errorMessage:
      error === null || authErrorField(error, CHANGE_PASSWORD_ERROR_FIELDS) !== undefined
        ? null
        : authErrorMessage(error, locale),
  };
}
