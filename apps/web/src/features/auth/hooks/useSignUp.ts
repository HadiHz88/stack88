import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { authClient } from '../api/auth-client';
import { authErrorMessage } from '../utils/auth-errors';
import { parseRedirectTarget } from '../utils/redirect-target';

type SignUpInput = {
  name: string;
  email: string;
  password: string;
};

export function useSignUp(redirect: string | undefined) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (input: SignUpInput) => {
      const { error } = await authClient.signUp.email(input);

      if (error) throw new Error(authErrorMessage(error));
    },
    onSuccess: async () => {
      queryClient.clear();

      const target = parseRedirectTarget(redirect);

      await navigate({ to: target.pathname, search: target.search, replace: true });
    },
  });

  return {
    signUp: mutate,
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
