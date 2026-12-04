import { useTranslation } from 'react-i18next';

import { Callout, Card, Input, Spinner, Text } from '@monostack-kit/ui';

import { AdminUserRow } from '$/features/auth/components/AdminUserRow';
import { useAdminUsers } from '$/features/auth/hooks/useAdminUsers';

export function AdminUsersCard() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const vm = useAdminUsers();
  const title = t('admin.usersTitle');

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
        <Callout variant="danger">{t('admin.loadError')}</Callout>
      </Card>
    );
  }

  return (
    <Card title={title}>
      <Input
        aria-label={t('admin.searchPlaceholder')}
        onChange={(event) => vm.setSearch(event.target.value)}
        placeholder={t('admin.searchPlaceholder')}
        type="search"
        value={vm.search}
      />
      {vm.users.length === 0 ? (
        <Text tone="muted">{t('admin.empty')}</Text>
      ) : (
        <ul className="divide-y divide-line">
          {vm.users.map((user) => (
            <AdminUserRow
              isBusy={vm.pendingUserId === user.id}
              isCurrentUser={user.id === vm.currentUserId}
              key={user.id}
              onToggleBan={vm.toggleBan}
              onToggleRole={vm.toggleRole}
              user={user}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
