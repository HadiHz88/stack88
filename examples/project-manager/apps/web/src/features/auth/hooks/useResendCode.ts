import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { toast } from '@project-manager/ui';

import { authErrorMessage } from '$/features/auth/utils/auth-errors.utils';
import { useLocale } from '$/shared/hooks/useLocale';

export function useResendCode(send: () => Promise<void>) {
  const locale = useLocale();
  const { t } = useTranslation('auth');

  const { mutate, isPending } = useMutation({
    mutationFn: send,
    onSuccess: () => toast.success(t('code.resent')),
    onError: (error) => toast.error(authErrorMessage(error, locale)),
  });

  return {
    resend: () => mutate(),
    isResending: isPending,
  };
}
