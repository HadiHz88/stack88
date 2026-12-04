import { useTranslation } from 'react-i18next';

import { DataTable } from '@monostack-kit/table';
import { Callout, Card } from '@monostack-kit/ui';

import { AdminBulkActions } from '$/features/auth/components/AdminBulkActions';
import { AdminBulkBanDialog } from '$/features/auth/components/AdminBulkBanDialog';
import { AdminBulkRoleDialog } from '$/features/auth/components/AdminBulkRoleDialog';
import { AdminConfirmDialog } from '$/features/auth/components/AdminConfirmDialog';
import { AdminRoleFilter } from '$/features/auth/components/AdminRoleFilter';
import { useAdminUsers } from '$/features/auth/hooks/useAdminUsers';
import type { AdminUsersSearch } from '$/features/auth/model/admin-users.types';
import { LoadingCard } from '$/shared/components/LoadingCard';

type Props = {
  search: AdminUsersSearch;
  onSearchChange: (patch: AdminUsersSearch) => void;
};

export function AdminUsersCard({ search, onSearchChange }: Props) {
  const { t } = useTranslation('auth');
  const vm = useAdminUsers(search, onSearchChange);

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
      <DataTable
        empty={t('admin.empty')}
        filters={<AdminRoleFilter onChange={vm.setRoleFilter} value={vm.roleFilter} />}
        isFetching={vm.isFetching}
        searchLabel={t('admin.searchPlaceholder')}
        selectionActions={(users) => (
          <AdminBulkActions
            onBan={vm.requestBulkBan}
            onChangeRole={vm.requestBulkRole}
            users={users}
          />
        )}
        table={vm.table}
      />
      <AdminConfirmDialog
        confirmation={vm.confirmation}
        loading={vm.isConfirming}
        onConfirm={vm.confirm}
        onOpenChange={vm.setConfirmOpen}
        open={vm.isConfirmOpen}
      />
      <AdminBulkRoleDialog
        count={vm.bulkCount}
        loading={vm.isApplyingBulk}
        onOpenChange={vm.closeBulk}
        onRoleChange={vm.setBulkRole}
        onSubmit={vm.applyBulk}
        open={vm.bulkOpenKind === 'role'}
        role={vm.bulkRole}
      />
      <AdminBulkBanDialog
        count={vm.bulkCount}
        loading={vm.isApplyingBulk}
        onConfirm={vm.applyBulk}
        onOpenChange={vm.closeBulk}
        open={vm.bulkOpenKind === 'ban'}
      />
    </Card>
  );
}
