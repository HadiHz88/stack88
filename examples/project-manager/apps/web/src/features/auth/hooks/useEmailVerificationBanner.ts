import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '@project-manager/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { useAuthMethods } from '$/features/auth/hooks/useAuthMethods';
import { useSession } from '$/features/auth/hooks/useSession';
import { useVerifyEmail } from '$/features/auth/hooks/useVerifyEmail';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';

export function useEmailVerificationBanner() {
  const { t } = useTranslation('auth');
  const queryClient = useQueryClient();
  const { user, session } = useSession();
  const { confirmsEmail } = useAuthMethods();
  const [isDialogOpen, setDialogOpen] = useState(false);

  const verification = useVerifyEmail({
    email: user.email,
    onVerified: async () => {
      // Verifying signs in again (`autoSignInAfterVerification`), so the session this page was
      // using is now a duplicate in the list of active sessions.
      await authClient.revokeSession({ token: session.token });
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.SESSION });
      setDialogOpen(false);
      toast.success(t('account.emailVerification.verified'));
    },
  });

  return {
    isVisible: confirmsEmail && !user.emailVerified,
    email: user.email,
    isDialogOpen,
    setDialogOpen: (open: boolean) => {
      if (!open) {
        verification.reset();
      }
      setDialogOpen(open);
    },
    verification,
  };
}
