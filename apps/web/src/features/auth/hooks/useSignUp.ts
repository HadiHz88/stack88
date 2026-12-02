import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { authClient } from '$/features/auth/api/auth-client';
import type { SignUpInput } from '$/features/auth/model/auth.types';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';

export function useSignUp(redirect: string | undefined) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (input: SignUpInput) => {
      const { error: authError } = await authClient.signUp.email(input);

      if (authError) {
        throw new Error(authErrorMessage(authError));
      }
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
