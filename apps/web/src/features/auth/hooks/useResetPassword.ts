import { useMutation } from '@tanstack/react-query';

import { authClient } from '../api/auth-client';
import { authErrorMessage } from '../utils/auth-errors';

type ResetPasswordInput = {
  token: string;
  newPassword: string;
};

export function useResetPassword() {
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: async (input: ResetPasswordInput) => {
      const { error } = await authClient.resetPassword(input);

      if (error) throw new Error(authErrorMessage(error));
    },
  });

  return {
    resetPassword: mutate,
    isPending,
    isSuccess,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
