import { useMutation } from '@tanstack/react-query';

import type { SocialProvider } from '@project-manager/schemas';

import { authClient } from '$/features/auth/api/auth-client';
import { SOCIAL_ERROR_PATH } from '$/features/auth/model/auth.constants';
import { authErrorMessage, throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';
import { signInCallbacks } from '$/features/auth/utils/sign-in-callbacks.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useSocialSignIn(redirect: string | undefined) {
  const locale = useLocale();

  const { mutate, isPending, variables, error } = useMutation({
    // The client leaves for the provider's page by itself once the API answers with its address.
    mutationFn: async (provider: SocialProvider) => {
      const { error: authError } = await authClient.signIn.social({
        provider,
        ...signInCallbacks(redirect, globalThis.location.origin, SOCIAL_ERROR_PATH),
      });

      throwIfAuthError(authError);
    },
  });

  return {
    signIn: (provider: SocialProvider) => mutate(provider),
    pendingProvider: isPending ? variables : null,
    errorMessage: error === null ? null : authErrorMessage(error, locale),
  };
}
