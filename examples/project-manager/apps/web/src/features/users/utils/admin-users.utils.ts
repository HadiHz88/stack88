import {
  ADMIN_ROLE,
  DEFAULT_USER_ROLE,
  MANAGED_USER_SORT_FIELDS,
  SORT_DESCENDING_PREFIX,
} from '@project-manager/schemas';

import type {
  AdminUser,
  AdminUserRole,
  AdminUsersListQuery,
  AdminUsersSearch,
} from '$/features/users/model/admin-users.types';
import { ADMIN_USERS_DEFAULT_SORT } from '$/features/users/model/users.constants';

const SORT_KEYS: ReadonlySet<string> = new Set(
  MANAGED_USER_SORT_FIELDS.flatMap((field) => [field, `${SORT_DESCENDING_PREFIX}${field}`]),
);

function isSortKey(sort: string): sort is NonNullable<AdminUsersListQuery['sort']> {
  return SORT_KEYS.has(sort);
}

// The URL forgives a hand-edited sort, the API does not: an unknown one falls back to the default.
export function adminUsersListQuery(search: AdminUsersSearch): AdminUsersListQuery {
  const sort = search.sort ?? ADMIN_USERS_DEFAULT_SORT;

  return {
    page: search.page,
    pageSize: search.pageSize,
    q: search.q,
    role: search.role,
    sort: isSortKey(sort) ? sort : ADMIN_USERS_DEFAULT_SORT,
  };
}

export function parseRoleFilter(value: string): AdminUserRole | undefined {
  return value === ADMIN_ROLE || value === DEFAULT_USER_ROLE ? value : undefined;
}

// Offers the role that changes something: a selection of admins only defaults to user.
export function suggestedBulkRole(users: readonly AdminUser[]): AdminUserRole {
  return users.every((user) => user.role === ADMIN_ROLE) ? DEFAULT_USER_ROLE : ADMIN_ROLE;
}
