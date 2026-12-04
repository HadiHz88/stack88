import { useTranslation } from 'react-i18next';

import { Button, Callout, Text } from '@monostack-kit/ui';

import { SessionRow } from '$/features/auth/components/SessionRow';
import { useRevokeOtherSessions } from '$/features/auth/hooks/useRevokeOtherSessions';
import { useRevokeSession } from '$/features/auth/hooks/useRevokeSession';
import type { ActiveSession } from '$/features/auth/model/auth.types';

type Props = {
  sessions: ActiveSession[];
  currentSessionId: string;
};

export function ActiveSessionsList({ sessions, currentSessionId }: Props) {
  const { t } = useTranslation('auth');
  const { revokeSession, revokingToken, errorMessage: revokeError } = useRevokeSession();
  const {
    revokeOtherSessions,
    isPending: isRevokingOthers,
    errorMessage: revokeOthersError,
  } = useRevokeOtherSessions();

  const hasOtherSessions = sessions.some((item) => item.id !== currentSessionId);
  const actionError = revokeError ?? revokeOthersError;

  return (
    <div className="space-y-3">
      {actionError === null ? null : <Callout variant="danger">{actionError}</Callout>}
      {sessions.length === 0 ? (
        <Text tone="muted">{t('account.sessions.empty')}</Text>
      ) : (
        <ul className="divide-y divide-line">
          {sessions.map((session) => (
            <SessionRow
              isCurrent={session.id === currentSessionId}
              isRevoking={revokingToken === session.token}
              key={session.id}
              onRevoke={revokeSession}
              session={session}
            />
          ))}
        </ul>
      )}
      {hasOtherSessions ? (
        <div className="flex justify-end pt-2">
          <Button
            loading={isRevokingOthers}
            onClick={() => revokeOtherSessions()}
            size="sm"
            variant="outline"
          >
            {isRevokingOthers
              ? t('account.sessions.revokingOthers')
              : t('account.sessions.revokeOthers')}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
