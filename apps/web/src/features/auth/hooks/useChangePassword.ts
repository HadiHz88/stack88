import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { toast } from '@monostack-kit/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { changePasswordFormSchema } from '$/features/auth/model/auth.schema';
import type { ChangePasswordInput } from '$/features/auth/model/auth.types';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { resolveAuthValidationKey } from '$/features/auth/utils/auth-validation.utils';

export function useChangePassword() {
  const { t } = useTranslation('auth');
  const form = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });

  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: async (input: ChangePasswordInput) => {
      const { error: authError } = await authClient.changePassword({
        currentPassword: input.currentPassword,
        newPassword: input.newPassword,
        revokeOtherSessions: false,
      });

      if (authError) {
        throw new Error(authErrorMessage(authError));
      }
    },
    onSuccess: () => {
      form.reset();
      toast.success(t('account.password.saved'));
    },
  });

  const currentPasswordErrorKey = resolveAuthValidationKey(
    form.formState.errors.currentPassword?.message,
  );
  const newPasswordErrorKey = resolveAuthValidationKey(form.formState.errors.newPassword?.message);

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: {
      currentPassword: currentPasswordErrorKey ? t(currentPasswordErrorKey) : undefined,
      newPassword: newPasswordErrorKey ? t(newPasswordErrorKey) : undefined,
    },
    isPending,
    isSuccess,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
