import { useTranslation } from 'react-i18next';

import { Avatar, Badge, tableVariants, Text } from '@monostack-kit/ui';

import { AdminUserActions } from '$/features/auth/components/AdminUserActions';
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

const table = tableVariants();

export function AdminUserRow({ user, isCurrentUser, isBusy, onToggleRole, onToggleBan }: Props) {
  const { t } = useTranslation('auth');
  const locale = useLocale();
  const isAdmin = user.role === ADMIN_ROLE;
  const isBanned = user.banned === true;

  return (
    <tr className={table.row()}>
      <td className={table.cell()}>
        <div className="flex items-center gap-3">
          <Avatar name={user.name} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Text className="truncate" variant="label">
                {user.name}
              </Text>
              {isCurrentUser ? <Badge variant="neutral">{t('admin.you')}</Badge> : null}
              {isBanned ? <Badge variant="danger">{t('admin.banned')}</Badge> : null}
            </div>
            <Text className="truncate" variant="caption">
              {user.email}
            </Text>
          </div>
        </div>
      </td>
      <td className={table.cell({ className: 'max-sm:hidden' })}>
        <Badge variant={isAdmin ? 'accent' : 'neutral'}>
          {isAdmin ? t('admin.roles.admin') : t('admin.roles.user')}
        </Badge>
      </td>
      <td className={table.cell({ className: 'whitespace-nowrap text-muted max-md:hidden' })}>
        {formatLongDate(user.createdAt, locale)}
      </td>
      <td className={table.cell({ className: 'w-px text-end' })}>
        {isCurrentUser ? null : (
          <AdminUserActions
            isBusy={isBusy}
            onToggleBan={onToggleBan}
            onToggleRole={onToggleRole}
            user={user}
          />
        )}
      </td>
    </tr>
  );
}
