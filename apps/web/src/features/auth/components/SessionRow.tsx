import { useTranslation } from 'react-i18next';

import { Badge, Button, Text } from '@monostack-kit/ui';

import type { ActiveSession } from '$/features/auth/model/auth.types';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

type Props = {
  session: ActiveSession;
  isCurrent: boolean;
  isRevoking: boolean;
  onRevoke: (token: string) => void;
};

export function SessionRow({ session, isCurrent, isRevoking, onRevoke }: Props) {
  const { t } = useTranslation('auth');
  const locale = useLocale();
  const device = session.userAgent?.trim() || t('account.sessions.unknownDevice');
  const startedDate = formatLongDate(session.createdAt, locale);

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0 space-y-0.5">
        <div className="flex items-center gap-2">
          <Text className="truncate" variant="label">
            {device}
          </Text>
          {isCurrent ? <Badge variant="accent">{t('account.sessions.current')}</Badge> : null}
        </div>
        <Text variant="caption">
          {t('account.sessions.startedOn', { date: startedDate })}
          {session.ipAddress ? ` · ${session.ipAddress}` : ''}
        </Text>
      </div>
      {isCurrent ? null : (
        <Button
          loading={isRevoking}
          onClick={() => onRevoke(session.token)}
          size="sm"
          variant="outline"
        >
          {isRevoking ? t('account.sessions.revoking') : t('account.sessions.revoke')}
        </Button>
      )}
    </li>
  );
}
