import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { authClient } from '../api/auth-client';
import { authErrorMessage } from '../utils/auth-errors';

export function useSignOut() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutate, isPending, error } = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.signOut();

      if (error) throw new Error(authErrorMessage(error));
    },
    // A failed sign-out must still not leave the previous identity cached.
    onSettled: async () => {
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
