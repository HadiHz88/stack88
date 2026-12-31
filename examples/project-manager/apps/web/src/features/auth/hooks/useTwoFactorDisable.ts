import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '@project-manager/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { usePasswordConfirm } from '$/features/auth/hooks/usePasswordConfirm';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import { throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';

export function useTwoFactorDisable() {
  const { t } = useTranslation('auth');
  const queryClient = useQueryClient();
  const [isOpen, setOpen] = useState(false);

  const password = usePasswordConfirm({
    confirm: async (value) => {
      const { error } = await authClient.twoFactor.disable({ password: value });
      throwIfAuthError(error);
    },
    onConfirmed: async () => {
      setOpen(false);
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.SESSION });
      toast.success(t('account.twoFactor.disabledToast'));
    },
  });

  return {
    isOpen,
    open: () => setOpen(true),
    onOpenChange: (next: boolean) => {
      if (!next) {
        password.reset();
      }
      setOpen(next);
    },
    password,
  };
}
