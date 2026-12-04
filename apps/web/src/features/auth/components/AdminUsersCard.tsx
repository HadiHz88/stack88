import { useTranslation } from 'react-i18next';

import { Callout, Card, Input, Text } from '@monostack-kit/ui';
import { MagnifyingGlassIcon } from '@monostack-kit/ui/icons';

import { AdminConfirmDialog } from '$/features/auth/components/AdminConfirmDialog';
import { AdminUsersTable } from '$/features/auth/components/AdminUsersTable';
import { useAdminUsers } from '$/features/auth/hooks/useAdminUsers';
import { LoadingCard } from '$/shared/components/LoadingCard';

export function AdminUsersCard() {
  const { t } = useTranslation('auth');
  const vm = useAdminUsers();

  if (vm.isPending) {
    return <LoadingCard />;
  }

  if (vm.isError) {
    return (
      <Card>
        <Callout variant="danger">{t('admin.loadError')}</Callout>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden" padding="none">
      <div className="border-b border-line p-4 sm:px-6">
        <div className="relative max-w-sm">
          <MagnifyingGlassIcon
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          />
          <Input
            aria-label={t('admin.searchPlaceholder')}
            className="ps-9"
            onChange={(event) => vm.setSearch(event.target.value)}
            placeholder={t('admin.searchPlaceholder')}
            type="search"
            value={vm.search}
          />
        </div>
      </div>
      {vm.users.length === 0 ? (
        <Text className="p-6" tone="muted">
          {t('admin.empty')}
        </Text>
      ) : (
        <AdminUsersTable
          currentUserId={vm.currentUserId}
          onToggleBan={vm.requestBanToggle}
          onToggleRole={vm.requestRoleToggle}
          pendingUserId={vm.pendingUserId}
          users={vm.users}
        />
      )}
      <AdminConfirmDialog
        confirmation={vm.confirmation}
        loading={vm.isConfirming}
        onConfirm={vm.confirm}
        onOpenChange={vm.setConfirmOpen}
        open={vm.isConfirmOpen}
      />
    </Card>
  );
}
