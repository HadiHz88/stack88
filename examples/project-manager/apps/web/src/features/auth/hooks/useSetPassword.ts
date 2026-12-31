import { useMutation } from '@tanstack/react-query';

import { authClient } from '$/features/auth/api/auth-client';
import { useSession } from '$/features/auth/hooks/useSession';
import { RESET_PASSWORD_PATH } from '$/features/auth/model/auth.constants';
import { authErrorMessage, throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';
import { env } from '$/lib/env';
import { webPageUrl } from '$/lib/web-url.utils';
import { useLocale } from '$/shared/hooks/useLocale';

// The reset link, since it also proves the inbox: an open session alone must not add a password.
export function useSetPassword() {
  const locale = useLocale();
  const {
    user: { email },
  } = useSession();

  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: async () => {
      const { error: authError } = await authClient.requestPasswordReset({
        email,
        redirectTo: webPageUrl(RESET_PASSWORD_PATH, env.VITE_WEB_URL, window.location.origin),
      });

      throwIfAuthError(authError);
    },
  });

  return {
    email,
    send: () => mutate(),
    isPending,
    isSent: isSuccess,
    errorMessage: error === null ? null : authErrorMessage(error, locale),
  };
}
