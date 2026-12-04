import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import { useAdminUserMutations } from '$/features/auth/hooks/useAdminUserMutations';
import { useSession } from '$/features/auth/hooks/useSession';
import { ADMIN_ROLE } from '$/features/auth/model/auth.constants';
import type { AdminConfirmation, AdminUser } from '$/features/auth/model/auth.types';
import { adminUsersQueryOptions } from '$/features/auth/queries/auth.queries';

export function useAdminUsers() {
  const session = useSession();
  const [search, setSearch] = useState('');
  const usersQuery = useQuery(adminUsersQueryOptions);
  const [confirmation, setConfirmation] = useState<AdminConfirmation | null>(null);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const { ban, role } = useAdminUserMutations(() => setConfirmOpen(false));

  // The confirmation outlives `isConfirmOpen` so the dialog keeps its text while it fades out.
  function askToConfirm(next: AdminConfirmation) {
    setConfirmation(next);
    setConfirmOpen(true);
  }

  const query = search.trim().toLowerCase();
  const users = (usersQuery.data ?? []).filter(
    (user) =>
      query.length === 0 ||
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query),
  );

  return {
    users,
    currentUserId: session.user.id,
    search,
    setSearch,
    isPending: usersQuery.isPending,
    isError: usersQuery.error !== null,
    pendingUserId:
      (ban.isPending ? ban.variables.id : null) ?? (role.isPending ? role.variables.id : null),
    requestBanToggle: (user: AdminUser) =>
      user.banned ? ban.mutate(user) : askToConfirm({ kind: 'ban', user }),
    requestRoleToggle: (user: AdminUser) =>
      askToConfirm({ kind: user.role === ADMIN_ROLE ? 'removeAdmin' : 'makeAdmin', user }),
    confirmation,
    isConfirmOpen,
    isConfirming: ban.isPending || role.isPending,
    setConfirmOpen,
    confirm: () => {
      if (confirmation === null) {
        return;
      }

      (confirmation.kind === 'ban' ? ban : role).mutate(confirmation.user);
    },
  };
}
