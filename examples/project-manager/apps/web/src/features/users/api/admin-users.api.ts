import { usersContract } from '@project-manager/contracts';
import {
  ADMIN_ROLE,
  DEFAULT_USER_ROLE,
  type BulkResult,
  type ManagedUserPage,
  type UserRole,
} from '@project-manager/schemas';

import type { AdminUser, AdminUsersListQuery } from '$/features/users/model/admin-users.types';
import { callEndpoint } from '$/lib/api-client';

export function listUsers(
  query: AdminUsersListQuery,
  signal?: AbortSignal,
): Promise<ManagedUserPage> {
  return callEndpoint(usersContract.list, { query, signal });
}

export function setUsersRole(userIds: readonly string[], role: UserRole): Promise<BulkResult> {
  return callEndpoint(usersContract.setRole, { body: { userIds: [...userIds], role } });
}

export function banUsers(userIds: readonly string[]): Promise<BulkResult> {
  return callEndpoint(usersContract.ban, { body: { userIds: [...userIds] } });
}

export async function toggleUserBan(user: AdminUser): Promise<AdminUser> {
  await callEndpoint(user.banned ? usersContract.unban : usersContract.ban, {
    body: { userIds: [user.id] },
  });

  return user;
}

export async function toggleUserRole(user: AdminUser): Promise<AdminUser> {
  await setUsersRole([user.id], user.role === ADMIN_ROLE ? DEFAULT_USER_ROLE : ADMIN_ROLE);

  return user;
}
