import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authClient } from '$/features/auth/api/auth-client';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';

export function useRevokeOtherSessions() {
  const queryClient = useQueryClient();

  const { mutate, isPending, error } = useMutation({
    mutationFn: async () => {
      const { error: authError } = await authClient.revokeOtherSessions();

      if (authError) {
        throw new Error(authErrorMessage(authError));
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.SESSIONS });
    },
  });

  return {
    revokeOtherSessions: mutate,
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
