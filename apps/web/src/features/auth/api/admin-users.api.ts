import { authClient } from '$/features/auth/api/auth-client';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { ADMIN_ROLE, DEFAULT_USER_ROLE } from '$/features/auth/model/auth.constants';
import type { AdminUser, AdminUserRole } from '$/features/auth/model/auth.types';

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
