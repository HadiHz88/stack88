import { useTranslation } from 'react-i18next';

import { Badge, Button, Text } from '@project-manager/ui';
import { DesktopIcon, DeviceMobileIcon } from '@project-manager/ui/icons';

import type { ActiveSession } from '$/features/auth/model/auth.types';
import { summarizeUserAgent } from '$/features/auth/utils/user-agent.utils';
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
  const { browser, os, isMobile } = summarizeUserAgent(session.userAgent);
  const device =
    browser !== null && os !== null
      ? t('account.sessions.device', { browser, os })
      : (browser ?? os ?? t('account.sessions.unknownDevice'));
  const DeviceIcon = isMobile ? DeviceMobileIcon : DesktopIcon;

  return (
    <li className="flex items-center gap-4 px-6 py-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle text-muted">
        <DeviceIcon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <Text className="truncate" variant="label">
            {device}
          </Text>
          {isCurrent ? <Badge variant="accent">{t('account.sessions.current')}</Badge> : null}
        </div>
        <Text variant="caption">
          {t('account.sessions.startedOn', { date: formatLongDate(session.createdAt, locale) })}
          {session.ipAddress ? `, ${session.ipAddress}` : ''}
        </Text>
      </div>
      {isCurrent ? null : (
        <Button
          loading={isRevoking}
          onClick={() => onRevoke(session.token)}
          size="sm"
          variant="ghost"
        >
          {isRevoking ? t('account.sessions.revoking') : t('account.sessions.revoke')}
        </Button>
      )}
    </li>
  );
}
