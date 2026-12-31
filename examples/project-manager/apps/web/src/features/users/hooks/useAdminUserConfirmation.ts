import { useState } from 'react';

import { ADMIN_ROLE } from '@project-manager/schemas';

import { useAdminUserMutations } from '$/features/users/hooks/useAdminUserMutations';
import type { AdminConfirmation, AdminUser } from '$/features/users/model/admin-users.types';

export function useAdminUserConfirmation() {
  const [confirmation, setConfirmation] = useState<AdminConfirmation | null>(null);
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const { ban, role } = useAdminUserMutations(() => setConfirmOpen(false));

  // The confirmation outlives `isConfirmOpen` so the dialog keeps its text while it fades out.
  function askToConfirm(next: AdminConfirmation) {
    setConfirmation(next);
    setConfirmOpen(true);
  }

  return {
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
