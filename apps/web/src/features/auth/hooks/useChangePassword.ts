import { useMutation } from '@tanstack/react-query';

import { authClient } from '$/features/auth/api/auth-client';
import type { ChangePasswordInput } from '$/features/auth/model/auth.types';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';

export function useChangePassword(onSuccess?: () => void) {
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
      onSuccess?.();
    },
  });

  return {
    changePassword: mutate,
    isPending,
    isSuccess,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
