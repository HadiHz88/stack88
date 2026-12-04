import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '@monostack-kit/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { useSession } from '$/features/auth/hooks/useSession';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import { sessionsQueryOptions } from '$/features/auth/queries/auth.queries';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useActiveSessions() {
  const locale = useLocale();
  const { t } = useTranslation('auth');
  const currentSession = useSession();
  const queryClient = useQueryClient();
  const sessionsQuery = useQuery(sessionsQueryOptions);
  const [isConfirmingRevokeOthers, setConfirmingRevokeOthers] = useState(false);

  const revokeMutation = useMutation({
    mutationFn: async (token: string) => {
      const { error } = await authClient.revokeSession({ token });
      if (error) {
        throw new AuthRequestError(error);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.SESSIONS });
      toast.success(t('account.sessions.revoked'));
    },
  });

  const revokeOthersMutation = useMutation({
    mutationFn: async () => {
      const { error } = await authClient.revokeOtherSessions();
      if (error) {
        throw new AuthRequestError(error);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.SESSIONS });
      toast.success(t('account.sessions.revokedOthers'));
    },
    onSettled: () => setConfirmingRevokeOthers(false),
  });

  const sessions = sessionsQuery.data ?? [];
  const currentSessionId = currentSession.session.id;
  const actionError = revokeMutation.error ?? revokeOthersMutation.error;

  return {
    sessions,
    currentSessionId,
    isPending: sessionsQuery.isPending,
    isError: sessionsQuery.error !== null,
    hasOtherSessions: sessions.some((item) => item.id !== currentSessionId),
    revokingToken: revokeMutation.isPending ? revokeMutation.variables : null,
    isRevokingOthers: revokeOthersMutation.isPending,
    actionErrorMessage: actionError === null ? null : authErrorMessage(actionError, locale),
    revokeSession: revokeMutation.mutate,
    isConfirmingRevokeOthers,
    setConfirmingRevokeOthers,
    revokeOtherSessions: () => revokeOthersMutation.mutate(),
  };
}
