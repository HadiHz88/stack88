import { useTranslation } from 'react-i18next';

import { Badge, Button, Text } from '@monostack-kit/ui';

import { ADMIN_ROLE } from '$/features/auth/model/auth.constants';
import type { AdminUser } from '$/features/auth/model/auth.types';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

type Props = {
  user: AdminUser;
  isCurrentUser: boolean;
  isBusy: boolean;
  onToggleRole: (user: AdminUser) => void;
  onToggleBan: (user: AdminUser) => void;
};

export function AdminUserRow({ user, isCurrentUser, isBusy, onToggleRole, onToggleBan }: Props) {
  const { t } = useTranslation('auth');
  const locale = useLocale();
  const isAdmin = user.role === ADMIN_ROLE;
  const isBanned = user.banned === true;
  const joinedDate = formatLongDate(user.createdAt, locale);

  return (
    <li className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <Text variant="label">{user.name}</Text>
          {user.role ? (
            <Badge className="uppercase" variant={isAdmin ? 'accent' : 'neutral'}>
              {user.role}
            </Badge>
          ) : null}
          {isBanned ? <Badge variant="danger">{t('admin.banned')}</Badge> : null}
          {isCurrentUser ? <Badge variant="neutral">{t('admin.you')}</Badge> : null}
        </div>
        <Text variant="caption">
          {user.email} · {t('admin.joinedOn', { date: joinedDate })}
        </Text>
      </div>
      {isCurrentUser ? null : (
        <div className="flex items-center gap-2">
          <Button disabled={isBusy} onClick={() => onToggleRole(user)} size="sm" variant="outline">
            {isAdmin ? t('admin.makeUser') : t('admin.makeAdmin')}
          </Button>
          <Button
            disabled={isBusy}
            onClick={() => onToggleBan(user)}
            size="sm"
            variant={isBanned ? 'secondary' : 'danger'}
          >
            {isBanned ? t('admin.unban') : t('admin.ban')}
          </Button>
        </div>
      )}
    </li>
  );
}
