import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { authClient } from '$/features/auth/api/auth-client';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { clearDesktopAuthToken } from '$/lib/desktop-auth.utils';

export function useSignOut() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutate, isPending, error } = useMutation({
    mutationFn: async () => {
      const { error: authError } = await authClient.signOut();

      if (authError) {
        throw new AuthRequestError(authError);
      }
    },
    // A failed sign-out must still not leave the previous identity cached.
    onSettled: async () => {
      clearDesktopAuthToken();
      queryClient.clear();

      await navigate({ to: '/sign-in', replace: true });
    },
  });

  return {
    signOut: mutate,
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
