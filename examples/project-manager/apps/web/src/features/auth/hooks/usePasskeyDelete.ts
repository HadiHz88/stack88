import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '@project-manager/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import type { UserPasskey } from '$/features/auth/model/auth.types';
import { authErrorMessage, throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function usePasskeyDelete() {
  const locale = useLocale();
  const { t } = useTranslation('auth');
  const queryClient = useQueryClient();
  const [target, setTarget] = useState<UserPasskey | null>(null);

  const { mutate, isPending } = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await authClient.passkey.deletePasskey({ id });
      throwIfAuthError(error);
    },
    onSuccess: async () => {
      setTarget(null);
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.PASSKEYS });
      toast.success(t('account.passkeys.deleted'));
    },
    onError: (error) => toast.error(authErrorMessage(error, locale)),
  });

  return {
    target,
    ask: setTarget,
    onOpenChange: (open: boolean) => {
      if (!open) {
        setTarget(null);
      }
    },
    confirm: () => {
      if (target !== null) {
        mutate(target.id);
      }
    },
    isPending,
  };
}
