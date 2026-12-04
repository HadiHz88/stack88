import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, Spinner, Text } from '@monostack-kit/ui';

import { SessionRow } from '$/features/auth/components/SessionRow';
import { useActiveSessions } from '$/features/auth/hooks/useActiveSessions';

export function ActiveSessionsCard() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const vm = useActiveSessions();
  const title = t('account.sessions.title');

  if (vm.isPending) {
    return (
      <Card title={title}>
        <div className="flex items-center gap-2">
          <Spinner size="sm" />
          <Text tone="muted">{tCommon('loading')}</Text>
        </div>
      </Card>
    );
  }

  if (vm.isError) {
    return (
      <Card title={title}>
        <Callout variant="danger">{t('account.sessions.loadError')}</Callout>
      </Card>
    );
  }

  return (
    <Card title={title}>
      {vm.actionErrorMessage === null ? null : (
        <Callout variant="danger">{vm.actionErrorMessage}</Callout>
      )}
      {vm.sessions.length === 0 ? (
        <Text tone="muted">{t('account.sessions.empty')}</Text>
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
        <div className="flex justify-end pt-2">
          <Button
            loading={vm.isRevokingOthers}
            onClick={vm.revokeOtherSessions}
            size="sm"
            variant="outline"
          >
            {vm.isRevokingOthers
              ? t('account.sessions.revokingOthers')
              : t('account.sessions.revokeOthers')}
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
