import { useMutation } from '@tanstack/react-query';

import { authClient } from '../api/auth-client';
import { authErrorMessage } from '../utils/auth-errors';

export function useForgotPassword() {
  const { mutate, isPending, isSuccess, error, variables } = useMutation({
    mutationFn: async (email: string) => {
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw new Error(authErrorMessage(error));
    },
  });

  return {
    requestReset: mutate,
    isPending,
    isSuccess,
    submittedEmail: variables ?? '',
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
