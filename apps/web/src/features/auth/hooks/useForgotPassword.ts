import { useMutation } from '@tanstack/react-query';

import { authClient } from '$/features/auth/api/auth-client';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';

export function useForgotPassword() {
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

  return {
    requestReset: mutate,
    isPending,
    isSuccess,
    submittedEmail: variables ?? '',
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
