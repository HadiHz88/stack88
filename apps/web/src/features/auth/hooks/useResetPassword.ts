import { useMutation } from '@tanstack/react-query';

import { authClient } from '$/features/auth/api/auth-client';
import type { ResetPasswordInput } from '$/features/auth/model/auth.types';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';

export function useResetPassword() {
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: async (input: ResetPasswordInput) => {
      const { error: authError } = await authClient.resetPassword(input);

      if (authError) {
        throw new Error(authErrorMessage(authError));
      }
    },
  });

  return {
    resetPassword: mutate,
    isPending,
    isSuccess,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
