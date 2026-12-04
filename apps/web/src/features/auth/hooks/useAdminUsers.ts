import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '@monostack-kit/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { useSession } from '$/features/auth/hooks/useSession';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import {
  ADMIN_ROLE,
  AUTH_QUERY_KEYS,
  DEFAULT_USER_ROLE,
} from '$/features/auth/model/auth.constants';
import type { AdminUser, AdminUserRole } from '$/features/auth/model/auth.types';
import { adminUsersQueryOptions } from '$/features/auth/queries/auth.queries';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';

async function toggleUserBan(user: AdminUser): Promise<AdminUser> {
  const response = user.banned
    ? await authClient.admin.unbanUser({ userId: user.id })
    : await authClient.admin.banUser({ userId: user.id });

  if (response.error) {
    throw new AuthRequestError(response.error);
  }

  return user;
}

async function toggleUserRole(user: AdminUser): Promise<AdminUser> {
  const nextRole: AdminUserRole = user.role === ADMIN_ROLE ? DEFAULT_USER_ROLE : ADMIN_ROLE;
  const { error } = await authClient.admin.setRole({ userId: user.id, role: nextRole });

  if (error) {
    throw new AuthRequestError(error);
  }

  return user;
}

export function useAdminUsers() {
  const { t } = useTranslation('auth');
  const session = useSession();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const usersQuery = useQuery(adminUsersQueryOptions);

  const banMutation = useMutation({
    mutationFn: toggleUserBan,
    onSuccess: async (user) => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.ADMIN_USERS });
      toast.success(
        t(user.banned ? 'admin.unbanSuccess' : 'admin.banSuccess', { name: user.name }),
      );
    },
    onError: (error) => toast.error(authErrorMessage(error)),
  });

  const roleMutation = useMutation({
    mutationFn: toggleUserRole,
    onSuccess: async (user) => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.ADMIN_USERS });
      toast.success(t('admin.roleUpdated', { name: user.name }));
    },
    onError: (error) => toast.error(authErrorMessage(error)),
  });

  const query = search.trim().toLowerCase();
  const users = (usersQuery.data ?? []).filter(
    (user) =>
      query.length === 0 ||
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query),
  );

  const pendingUserId =
    (banMutation.isPending ? banMutation.variables.id : null) ??
    (roleMutation.isPending ? roleMutation.variables.id : null);

  return {
    users,
    currentUserId: session.user.id,
    search,
    setSearch,
    isPending: usersQuery.isPending,
    isError: usersQuery.error !== null,
    pendingUserId,
    toggleBan: banMutation.mutate,
    toggleRole: roleMutation.mutate,
  };
}
