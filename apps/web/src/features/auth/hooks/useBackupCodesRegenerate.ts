import { useState } from 'react';

import { authClient } from '$/features/auth/api/auth-client';
import { usePasswordConfirm } from '$/features/auth/hooks/usePasswordConfirm';
import { throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';

export function useBackupCodesRegenerate() {
  const [isOpen, setOpen] = useState(false);
  const [codes, setCodes] = useState<string[] | null>(null);

  const password = usePasswordConfirm({
    confirm: async (value): Promise<string[]> => {
      const { data, error } = await authClient.twoFactor.generateBackupCodes({ password: value });
      throwIfAuthError(error);

      return data?.backupCodes ?? [];
    },
    onConfirmed: setCodes,
  });

  const onOpenChange = (next: boolean) => {
    if (!next) {
      password.reset();
      setCodes(null);
    }
    setOpen(next);
  };

  return {
    isOpen,
    open: () => setOpen(true),
    onOpenChange,
    finish: () => onOpenChange(false),
    codes,
    password,
  };
}
