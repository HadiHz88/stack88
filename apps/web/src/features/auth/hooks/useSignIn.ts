import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { authClient } from '../api/auth-client';
import { authErrorMessage } from '../utils/auth-errors';
import { parseRedirectTarget } from '../utils/redirect-target';

type SignInInput = {
  email: string;
  password: string;
};

export function useSignIn(redirect: string | undefined) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (input: SignInInput) => {
      const { error } = await authClient.signIn.email(input);

      if (error) throw new Error(authErrorMessage(error));
    },
    onSuccess: async () => {
      // Cached data belongs to the previous identity.
      queryClient.clear();

      const target = parseRedirectTarget(redirect);

      await navigate({ to: target.pathname, search: target.search, replace: true });
    },
  });

  return {
    signIn: mutate,
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
