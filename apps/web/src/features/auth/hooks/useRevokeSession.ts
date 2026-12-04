import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authClient } from '$/features/auth/api/auth-client';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';

export function useRevokeSession() {
  const queryClient = useQueryClient();

  const { mutate, isPending, variables, error } = useMutation({
    mutationFn: async (token: string) => {
      const { error: authError } = await authClient.revokeSession({ token });

      if (authError) {
        throw new Error(authErrorMessage(authError));
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.SESSIONS });
    },
  });

  return {
    revokeSession: mutate,
    revokingToken: isPending ? variables : null,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
