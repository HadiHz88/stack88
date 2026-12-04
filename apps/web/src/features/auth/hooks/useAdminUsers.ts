import { useQuery } from '@tanstack/react-query';

import { useServerTable } from '@monostack-kit/table';

import { useAdminBulkActions } from '$/features/auth/hooks/useAdminBulkActions';
import { useAdminUserColumns } from '$/features/auth/hooks/useAdminUserColumns';
import { useAdminUserConfirmation } from '$/features/auth/hooks/useAdminUserConfirmation';
import { useSession } from '$/features/auth/hooks/useSession';
import type { AdminUsersSearch } from '$/features/auth/model/admin-users.types';
import { ADMIN_USERS_DEFAULT_SORT } from '$/features/auth/model/auth.constants';
import type { AdminUserRole } from '$/features/auth/model/auth.types';
import { adminUsersQueryOptions } from '$/features/auth/queries/auth.queries';

export function useAdminUsers(
  search: AdminUsersSearch,
  onSearchChange: (patch: AdminUsersSearch) => void,
) {
  const session = useSession();
  const usersQuery = useQuery(adminUsersQueryOptions(search));
  const confirmation = useAdminUserConfirmation();
  const columns = useAdminUserColumns({
    currentUserId: session.user.id,
    pendingUserId: confirmation.pendingUserId,
    onToggleBan: confirmation.requestBanToggle,
    onToggleRole: confirmation.requestRoleToggle,
  });
  const table = useServerTable({
    data: usersQuery.data?.users ?? [],
    columns,
    rowCount: usersQuery.data?.total ?? 0,
    search,
    onSearchChange,
    getRowId: (user) => user.id,
    defaultSort: ADMIN_USERS_DEFAULT_SORT,
    enableRowSelection: (user) => user.id !== session.user.id,
  });
  const bulk = useAdminBulkActions(() => table.resetRowSelection());

  return {
    ...confirmation,
    ...bulk,
    table,
    isPending: usersQuery.isPending,
    isError: usersQuery.error !== null,
    isFetching: usersQuery.isPlaceholderData,
    roleFilter: search.role,
    setRoleFilter: (role: AdminUserRole | undefined) => onSearchChange({ role, page: undefined }),
  };
}
