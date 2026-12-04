import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '@monostack-kit/ui';

import { banUsers, setUsersRole } from '$/features/auth/api/admin-users.api';
import { AUTH_QUERY_KEYS, DEFAULT_USER_ROLE } from '$/features/auth/model/auth.constants';
import type {
  AdminBulkKind,
  AdminBulkRequest,
  AdminUser,
  AdminUserRole,
} from '$/features/auth/model/auth.types';
import { suggestedBulkRole } from '$/features/auth/utils/admin-users.utils';
import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';

type BulkVariables = AdminBulkRequest & { role: AdminUserRole };

export function useAdminBulkActions(onApplied: () => void) {
  const { t } = useTranslation('auth');
  const queryClient = useQueryClient();
  const [request, setRequest] = useState<AdminBulkRequest | null>(null);
  const [openKind, setOpenKind] = useState<AdminBulkKind | null>(null);
  const [role, setRole] = useState<AdminUserRole>(DEFAULT_USER_ROLE);

  const apply = useMutation({
    mutationFn: ({ kind, users, role: nextRole }: BulkVariables) =>
      kind === 'ban' ? banUsers(users) : setUsersRole(users, nextRole),
    onSuccess: async (result, { kind }) => {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.ADMIN_USERS });

      if (result.updated > 0) {
        toast.success(
          t(kind === 'ban' ? 'admin.bulk.banned' : 'admin.bulk.roleUpdated', {
            count: result.updated,
          }),
        );
      }

      if (result.failed > 0) {
        toast.error(t('admin.bulk.failed', { count: result.failed }));
      }

      onApplied();
    },
    onError: (error) => toast.error(authErrorMessage(error)),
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
