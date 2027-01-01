import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toast } from '@project-manager/ui';

import { authClient } from '$/features/auth/api/auth-client';
import { useCodeVerification } from '$/features/auth/hooks/useCodeVerification';
import { usePasswordConfirm } from '$/features/auth/hooks/usePasswordConfirm';
import { AuthRequestError } from '$/features/auth/model/auth-request.error';
import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import type { TwoFactorEnableStep, TwoFactorSetup } from '$/features/auth/model/auth.types';
import { TOTP_UNAVAILABLE_CODE } from '$/features/auth/model/two-factor.constants';
import { throwIfAuthError } from '$/features/auth/utils/auth-errors.utils';

export function useTwoFactorEnable() {
  const { t } = useTranslation('auth');
  const queryClient = useQueryClient();
  const [isOpen, setOpen] = useState(false);
  const [step, setStep] = useState<TwoFactorEnableStep>('password');
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);

  const password = usePasswordConfirm({
    confirm: async (value): Promise<TwoFactorSetup> => {
      const { data, error } = await authClient.twoFactor.enable({ password: value });
      throwIfAuthError(error);

      // The API answers `method: 'otp'` only when authenticator apps are turned off.
      if (data.method !== 'totp') {
        throw new AuthRequestError({ code: TOTP_UNAVAILABLE_CODE });
      }

      return { totpURI: data.totpURI, backupCodes: data.backupCodes };
    },
    onConfirmed: (result) => {
      setSetup(result);
      setStep('scan');
    },
  });

  const verification = useCodeVerification({
    verify: async (code) => {
      const { error } = await authClient.twoFactor.verifyTotp({ code });
      throwIfAuthError(error);
    },
    onVerified: () => setStep('backupCodes'),
  });

  const close = async () => {
    const enabled = step === 'backupCodes';

    setOpen(false);
    setStep('password');
    setSetup(null);
    password.reset();
    verification.reset();

    if (enabled) {
      await queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.SESSION });
      toast.success(t('account.twoFactor.enabledToast'));
    }
  };

  return {
    isOpen,
    open: () => setOpen(true),
    onOpenChange: (next: boolean) => (next ? setOpen(true) : void close()),
    finish: () => void close(),
    step,
    setup,
    password,
    verification,
  };
}
