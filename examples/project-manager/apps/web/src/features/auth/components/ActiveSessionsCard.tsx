import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, Text } from '@project-manager/ui';

import { RevokeOtherSessionsDialog } from '$/features/auth/components/RevokeOtherSessionsDialog';
import { SessionRow } from '$/features/auth/components/SessionRow';
import { useActiveSessions } from '$/features/auth/hooks/useActiveSessions';
import { LoadingCard } from '$/shared/components/LoadingCard';

export function ActiveSessionsCard() {
  const { t } = useTranslation('auth');
  const vm = useActiveSessions();

  if (vm.isPending) {
    return <LoadingCard />;
  }

  if (vm.isError) {
    return (
      <Card>
        <Callout variant="danger">{t('account.sessions.loadError')}</Callout>
      </Card>
    );
  }

  return (
    <Card padding="none">
      {vm.actionErrorMessage === null ? null : (
        <div className="px-6 pt-6">
          <Callout variant="danger">{vm.actionErrorMessage}</Callout>
        </div>
      )}
      {vm.sessions.length === 0 ? (
        <Text className="p-6" tone="muted">
          {t('account.sessions.empty')}
        </Text>
      ) : (
        <ul className="divide-y divide-line">
          {vm.sessions.map((session) => (
            <SessionRow
              isCurrent={session.id === vm.currentSessionId}
              isRevoking={vm.revokingToken === session.token}
              key={session.id}
              onRevoke={vm.revokeSession}
              session={session}
            />
          ))}
        </ul>
      )}
      {vm.hasOtherSessions ? (
        <div className="flex justify-end border-t border-line px-6 py-3">
          <Button onClick={() => vm.setConfirmingRevokeOthers(true)} size="sm" variant="outline">
            {t('account.sessions.revokeOthers')}
          </Button>
        </div>
      ) : null}
      <RevokeOtherSessionsDialog
        loading={vm.isRevokingOthers}
        onConfirm={vm.revokeOtherSessions}
        onOpenChange={vm.setConfirmingRevokeOthers}
        open={vm.isConfirmingRevokeOthers}
      />
    </Card>
  );
}
