import { keepPreviousData, queryOptions } from '@tanstack/react-query';

import { listUsers } from '$/features/users/api/admin-users.api';
import { getIdentityRequirement, getMe } from '$/features/users/api/users.api';
import type { AdminUsersSearch } from '$/features/users/model/admin-users.types';
import { USERS_QUERY_KEYS } from '$/features/users/model/users.constants';
import { adminUsersListQuery } from '$/features/users/utils/admin-users.utils';

export const meQueryOptions = queryOptions({
  queryKey: USERS_QUERY_KEYS.ME,
  queryFn: ({ signal }) => getMe(signal),
});

// Never kept: a password or two-step verification may have been set up since the last dialog.
export const identityQueryOptions = queryOptions({
  queryKey: USERS_QUERY_KEYS.IDENTITY,
  queryFn: ({ signal }) => getIdentityRequirement(signal),
  staleTime: 0,
  gcTime: 0,
});

// The previous page stays on screen while the next one loads, so paging does not flash a spinner.
export function adminUsersQueryOptions(search: AdminUsersSearch) {
  return queryOptions({
    queryKey: [...USERS_QUERY_KEYS.LIST, search],
    queryFn: ({ signal }) => listUsers(adminUsersListQuery(search), signal),
    placeholderData: keepPreviousData,
  });
}
