import { readPagination, readSorting } from '@monostack-kit/table';

import type { AdminUsersSearch } from '$/features/auth/model/admin-users.types';
import {
  ADMIN_ROLE,
  ADMIN_USERS_DEFAULT_SORT,
  ADMIN_USERS_EMAIL_MARKER,
  DEFAULT_USER_ROLE,
} from '$/features/auth/model/auth.constants';
import type { AdminUserRole } from '$/features/auth/model/auth.types';

// better-auth searches one field at a time, so a query that looks like an email searches emails
// and anything else searches names.
export function adminUsersListQuery(search: AdminUsersSearch) {
  const { pageIndex, pageSize } = readPagination(search);
  const [sort] = readSorting(search.sort ?? ADMIN_USERS_DEFAULT_SORT);
  const query = search.q;

  return {
    limit: pageSize,
    offset: pageIndex * pageSize,
    sortBy: sort?.id,
    sortDirection: sort?.desc === true ? ('desc' as const) : ('asc' as const),
    ...(query === undefined
      ? {}
      : {
          searchValue: query,
          searchField: query.includes(ADMIN_USERS_EMAIL_MARKER)
            ? ('email' as const)
            : ('name' as const),
          searchOperator: 'contains' as const,
        }),
    ...(search.role === undefined
      ? {}
      : { filterField: 'role', filterValue: search.role, filterOperator: 'eq' as const }),
  };
}

export function parseRoleFilter(value: string): AdminUserRole | undefined {
  return value === ADMIN_ROLE || value === DEFAULT_USER_ROLE ? value : undefined;
}
