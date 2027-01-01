import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { toast } from '@project-manager/ui';

import { toggleUserBan, toggleUserRole } from '$/features/users/api/admin-users.api';
import { USERS_QUERY_KEYS } from '$/features/users/model/users.constants';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useAdminUserMutations(onSettled: () => void) {
  const { t } = useTranslation('users');
  const queryClient = useQueryClient();

  const ban = useMutation({
    mutationFn: toggleUserBan,
    onSuccess: async (user) => {
      await queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.LIST });
      toast.success(
        t(user.banned ? 'admin.unbanSuccess' : 'admin.banSuccess', { name: user.name }),
      );
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }))),
    onSettled,
  });

  const role = useMutation({
    mutationFn: toggleUserRole,
    onSuccess: async (user) => {
      await queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.LIST });
      toast.success(t('admin.roleUpdated', { name: user.name }));
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }))),
    onSettled,
  });

  return { ban, role };
}
