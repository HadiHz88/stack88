import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authClient } from '$/features/auth/api/auth-client';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import type { UpdateProfileInput } from '$/features/auth/model/auth.types';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';

export function useUpdateProfile(onSuccess?: () => void) {
  const queryClient = useQueryClient();

  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: async (input: UpdateProfileInput) => {
      const { error: authError } = await authClient.updateUser(input);

      if (authError) {
        throw new Error(authErrorMessage(authError));
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.SESSION });
      onSuccess?.();
    },
  });

  return {
    updateProfile: mutate,
    isPending,
    isSuccess,
    errorMessage: error === null ? null : authErrorMessage(error),
  };
}
