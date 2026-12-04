import { useTranslation } from 'react-i18next';

import { tableVariants } from '@monostack-kit/ui';

import { AdminUserRow } from '$/features/auth/components/AdminUserRow';
import type { AdminUser } from '$/features/auth/model/auth.types';

type Props = {
  users: AdminUser[];
  currentUserId: string;
  pendingUserId: string | null;
  onToggleRole: (user: AdminUser) => void;
  onToggleBan: (user: AdminUser) => void;
};

const table = tableVariants();

export function AdminUsersTable({
  users,
  currentUserId,
  pendingUserId,
  onToggleRole,
  onToggleBan,
}: Props) {
  const { t } = useTranslation('auth');

  return (
    <table className={table.root()}>
      <thead className={table.head()}>
        <tr>
          <th className={table.headerCell()} scope="col">
            {t('admin.columns.user')}
          </th>
          <th className={table.headerCell({ className: 'max-sm:hidden' })} scope="col">
            {t('admin.columns.role')}
          </th>
          <th className={table.headerCell({ className: 'max-md:hidden' })} scope="col">
            {t('admin.columns.joined')}
          </th>
          <th className={table.headerCell()} scope="col">
            <span className="sr-only">{t('admin.columns.actions')}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <AdminUserRow
            isBusy={pendingUserId === user.id}
            isCurrentUser={user.id === currentUserId}
            key={user.id}
            onToggleBan={onToggleBan}
            onToggleRole={onToggleRole}
            user={user}
          />
        ))}
      </tbody>
    </table>
  );
}
