import { useTranslation } from 'react-i18next';

import { Callout, Card, Spinner, Text } from '@monostack-kit/ui';

import { ActiveSessionsList } from '$/features/auth/components/ActiveSessionsList';
import { useSessions } from '$/features/auth/hooks/useSessions';

type Props = {
  currentSessionId: string;
};

export function ActiveSessionsCard({ currentSessionId }: Props) {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const { data: sessions, isPending, error } = useSessions();
  const title = t('account.sessions.title');

  if (isPending) {
    return (
      <Card title={title}>
        <div className="flex items-center gap-2">
          <Spinner size="sm" />
          <Text tone="muted">{tCommon('loading')}</Text>
        </div>
      </Card>
    );
  }

  if (error !== null) {
    return (
      <Card title={title}>
        <Callout variant="danger">{t('account.sessions.loadError')}</Callout>
      </Card>
    );
  }

  return (
    <Card title={title}>
      <ActiveSessionsList currentSessionId={currentSessionId} sessions={sessions} />
    </Card>
  );
}
