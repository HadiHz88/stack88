import type { z } from 'zod';

import type { EndpointQuery, usersContract } from '@project-manager/contracts';
import type { ManagedUser, UserRole } from '@project-manager/schemas';

import type { adminUsersSearchSchema } from '$/features/users/model/admin-users.schema';

export type AdminUsersSearch = z.infer<typeof adminUsersSearchSchema>;

export type AdminUser = ManagedUser;

export type AdminUserRole = UserRole;

export type AdminConfirmation = {
  kind: 'ban' | 'makeAdmin' | 'removeAdmin';
  user: AdminUser;
};

export type AdminBulkKind = 'role' | 'ban';

export type AdminBulkRequest = {
  kind: AdminBulkKind;
  users: readonly AdminUser[];
};

export type AdminUsersListQuery = EndpointQuery<typeof usersContract.list>;
