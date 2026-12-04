import { authClient } from '$/features/auth/api/auth-client';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { ADMIN_ROLE, DEFAULT_USER_ROLE } from '$/features/auth/model/auth.constants';
import type { AdminBulkResult, AdminUser, AdminUserRole } from '$/features/auth/model/auth.types';
import { settleEach } from '$/features/auth/utils/admin-users.utils';

export async function toggleUserBan(user: AdminUser): Promise<AdminUser> {
  const response = user.banned
    ? await authClient.admin.unbanUser({ userId: user.id })
    : await authClient.admin.banUser({ userId: user.id });

  if (response.error) {
    throw new AuthRequestError(response.error);
  }

  return user;
}

export async function toggleUserRole(user: AdminUser): Promise<AdminUser> {
  const nextRole: AdminUserRole = user.role === ADMIN_ROLE ? DEFAULT_USER_ROLE : ADMIN_ROLE;
  const { error } = await authClient.admin.setRole({ userId: user.id, role: nextRole });

  if (error) {
    throw new AuthRequestError(error);
  }

  return user;
}

// better-auth has no bulk admin endpoints, so each user is a request of its own and one failure
// does not stop the rest.
export function setUsersRole(
  users: readonly AdminUser[],
  role: AdminUserRole,
): Promise<AdminBulkResult> {
  return settleEach(users, (user) => authClient.admin.setRole({ userId: user.id, role }));
}

export function banUsers(users: readonly AdminUser[]): Promise<AdminBulkResult> {
  return settleEach(users, (user) => authClient.admin.banUser({ userId: user.id }));
}
