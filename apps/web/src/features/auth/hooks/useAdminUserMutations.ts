import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { toast } from '@monostack-kit/ui';

import { toggleUserBan, toggleUserRole } from '$/features/auth/api/admin-users.api';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';

export function useAdminUserMutations(onSettled: () => void) {
  const { t } = useTranslation('auth');
  const queryClient = useQueryClient();

  const ban = useMutation({
    mutationFn: toggleUserBan,
    onSuccess: async (user) => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.ADMIN_USERS });
      toast.success(
        t(user.banned ? 'admin.unbanSuccess' : 'admin.banSuccess', { name: user.name }),
      );
    },
    onError: (error) => toast.error(authErrorMessage(error)),
    onSettled,
  });

  const role = useMutation({
    mutationFn: toggleUserRole,
    onSuccess: async (user) => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.ADMIN_USERS });
      toast.success(t('admin.roleUpdated', { name: user.name }));
    },
    onError: (error) => toast.error(authErrorMessage(error)),
    onSettled,
  });

  return { ban, role };
}
