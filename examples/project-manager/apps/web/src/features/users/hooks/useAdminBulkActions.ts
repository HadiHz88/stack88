import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_USER_ROLE } from '@project-manager/schemas';
import { toast } from '@project-manager/ui';

import { banUsers, setUsersRole } from '$/features/users/api/admin-users.api';
import type {
  AdminBulkKind,
  AdminBulkRequest,
  AdminUser,
  AdminUserRole,
} from '$/features/users/model/admin-users.types';
import { USERS_QUERY_KEYS } from '$/features/users/model/users.constants';
import { suggestedBulkRole } from '$/features/users/utils/admin-users.utils';
import { apiErrorMessage } from '$/shared/utils/error.utils';

type BulkVariables = AdminBulkRequest & { role: AdminUserRole };

export function useAdminBulkActions(onApplied: () => void) {
  const { t } = useTranslation('users');
  const queryClient = useQueryClient();
  const [request, setRequest] = useState<AdminBulkRequest | null>(null);
  const [openKind, setOpenKind] = useState<AdminBulkKind | null>(null);
  const [role, setRole] = useState<AdminUserRole>(DEFAULT_USER_ROLE);

  const apply = useMutation({
    mutationFn: ({ kind, users, role: nextRole }: BulkVariables) =>
      kind === 'ban'
        ? banUsers(users.map((user) => user.id))
        : setUsersRole(
            users.map((user) => user.id),
            nextRole,
          ),
    onSuccess: async (result, { kind }) => {
      await queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEYS.LIST });

      toast.success(
        t(kind === 'ban' ? 'admin.bulk.banned' : 'admin.bulk.roleUpdated', {
          count: result.updated,
        }),
      );

      onApplied();
    },
    onError: (error) =>
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }))),
    onSettled: () => setOpenKind(null),
  });

  // The request outlives the open state so a dialog keeps its count while it fades out.
  function open(kind: AdminBulkKind, users: readonly AdminUser[]) {
    setRequest({ kind, users });
    setOpenKind(kind);
  }

  return {
    bulkCount: request?.users.length ?? 0,
    bulkOpenKind: openKind,
    bulkRole: role,
    isApplyingBulk: apply.isPending,
    setBulkRole: setRole,
    requestBulkRole: (users: readonly AdminUser[]) => {
      setRole(suggestedBulkRole(users));
      open('role', users);
    },
    requestBulkBan: (users: readonly AdminUser[]) => open('ban', users),
    closeBulk: (isOpen: boolean) => {
      if (!isOpen) {
        setOpenKind(null);
      }
    },
    applyBulk: () => {
      if (request !== null) {
        apply.mutate({ ...request, role });
      }
    },
  };
}
