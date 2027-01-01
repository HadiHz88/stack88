import { useQuery } from '@tanstack/react-query';

import { useServerTable } from '@project-manager/table';

import { useAdminBulkActions } from '$/features/users/hooks/useAdminBulkActions';
import { useAdminUserColumns } from '$/features/users/hooks/useAdminUserColumns';
import { useAdminUserConfirmation } from '$/features/users/hooks/useAdminUserConfirmation';
import type { AdminUserRole, AdminUsersSearch } from '$/features/users/model/admin-users.types';
import { ADMIN_USERS_DEFAULT_SORT } from '$/features/users/model/users.constants';
import { adminUsersQueryOptions } from '$/features/users/queries/users.queries';

export function useAdminUsers(
  search: AdminUsersSearch,
  onSearchChange: (patch: AdminUsersSearch) => void,
  currentUserId: string,
) {
  const usersQuery = useQuery(adminUsersQueryOptions(search));
  const confirmation = useAdminUserConfirmation();
  const columns = useAdminUserColumns({
    currentUserId: currentUserId,
    pendingUserId: confirmation.pendingUserId,
    onToggleBan: confirmation.requestBanToggle,
    onToggleRole: confirmation.requestRoleToggle,
  });
  const table = useServerTable({
    data: usersQuery.data?.items ?? [],
    columns,
    rowCount: usersQuery.data?.total ?? 0,
    search,
    onSearchChange,
    getRowId: (user) => user.id,
    defaultSort: ADMIN_USERS_DEFAULT_SORT,
    enableRowSelection: (user) => user.id !== currentUserId,
  });
  const bulk = useAdminBulkActions(() => table.resetRowSelection());

  return {
    ...confirmation,
    ...bulk,
    table,
    isPending: usersQuery.isPending,
    isError: usersQuery.error !== null,
    isShowingPreviousPage: usersQuery.isPlaceholderData,
    roleFilter: search.role,
    setRoleFilter: (role: AdminUserRole | undefined) => onSearchChange({ role, page: undefined }),
  };
}
