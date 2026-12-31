import { useTranslation } from 'react-i18next';

import { DataTable } from '@project-manager/table';
import { Callout, Card } from '@project-manager/ui';

import { AdminBulkActions } from '$/features/users/components/AdminBulkActions';
import { AdminBulkBanDialog } from '$/features/users/components/AdminBulkBanDialog';
import { AdminBulkRoleDialog } from '$/features/users/components/AdminBulkRoleDialog';
import { AdminConfirmDialog } from '$/features/users/components/AdminConfirmDialog';
import { AdminRoleFilter } from '$/features/users/components/AdminRoleFilter';
import { useAdminUsers } from '$/features/users/hooks/useAdminUsers';
import type { AdminUsersSearch } from '$/features/users/model/admin-users.types';
import { LoadingCard } from '$/shared/components/LoadingCard';

type Props = {
  search: AdminUsersSearch;
  onSearchChange: (patch: AdminUsersSearch) => void;
  currentUserId: string;
};

export function AdminUsersCard({ search, onSearchChange, currentUserId }: Props) {
  const { t } = useTranslation('users');
  const vm = useAdminUsers(search, onSearchChange, currentUserId);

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
        isFetching={vm.isShowingPreviousPage}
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
