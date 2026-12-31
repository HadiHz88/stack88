import { useMutation } from '@tanstack/react-query';

import { authClient } from '$/features/auth/api/auth-client';
import { useCompleteSignIn } from '$/features/auth/hooks/useCompleteSignIn';
import { authErrorMessage, throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';
import { canUsePasskeys, isPasskeyCancelled } from '$/features/auth/utils/passkey.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function usePasskeySignIn(redirect: string | undefined) {
  const locale = useLocale();
  const completeSignIn = useCompleteSignIn(redirect);

  const { mutate, isPending, error } = useMutation({
    mutationFn: async () => {
      const { error: authError } = await authClient.signIn.passkey();

      if (isPasskeyCancelled(authError)) {
        return false;
      }

      throwIfAuthError(authError);
      return true;
    },
    onSuccess: async (signedIn) => {
      if (signedIn) {
        await completeSignIn();
      }
    },
  });

  return {
    isSupported: canUsePasskeys(),
    signIn: () => mutate(),
    isPending,
    errorMessage: error === null ? null : authErrorMessage(error, locale),
  };
}
