import { useTranslation } from 'react-i18next';

import { createSelectionColumn, createServerColumnHelper } from '@project-manager/table';

import { AdminUserActions } from '$/features/users/components/AdminUserActions';
import { AdminUserIdentity } from '$/features/users/components/AdminUserIdentity';
import { UserRoleBadge } from '$/features/users/components/UserRoleBadge';
import type { AdminUser } from '$/features/users/model/admin-users.types';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

type Options = {
  currentUserId: string;
  pendingUserId: string | null;
  onToggleRole: (user: AdminUser) => void;
  onToggleBan: (user: AdminUser) => void;
};

const column = createServerColumnHelper<AdminUser>();

// Column ids double as the users API's sort keys, so a sortable column keeps its field name.
export function useAdminUserColumns(options: Options) {
  const { t } = useTranslation('users');
  const locale = useLocale();

  return column.columns([
    createSelectionColumn<AdminUser>((user) => user.name),
    column.accessor('name', {
      header: t('admin.columns.user'),
      enableHiding: false,
      // Takes the room the other columns leave, so a long email truncates instead of scrolling.
      meta: { className: 'w-full max-w-0' },
      cell: ({ row }) => (
        <AdminUserIdentity
          isCurrentUser={row.original.id === options.currentUserId}
          user={row.original}
        />
      ),
    }),
    column.accessor('role', {
      header: t('admin.columns.role'),
      meta: { className: 'max-sm:hidden' },
      cell: ({ row }) => <UserRoleBadge role={row.original.role} />,
    }),
    column.accessor('createdAt', {
      header: t('admin.columns.joined'),
      meta: { className: 'whitespace-nowrap text-muted max-md:hidden' },
      cell: ({ row }) => formatLongDate(row.original.createdAt, locale),
    }),
    column.display({
      id: 'actions',
      header: () => <span className="sr-only">{t('admin.columns.actions')}</span>,
      enableHiding: false,
      meta: { className: 'w-px text-end' },
      cell: ({ row }) =>
        row.original.id === options.currentUserId ? null : (
          <AdminUserActions
            isBusy={options.pendingUserId === row.original.id}
            onToggleBan={options.onToggleBan}
            onToggleRole={options.onToggleRole}
            user={row.original}
          />
        ),
    }),
  ]);
}
