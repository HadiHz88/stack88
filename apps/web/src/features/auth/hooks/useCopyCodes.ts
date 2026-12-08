import { useTranslation } from 'react-i18next';

import { toast } from '@stack88/ui';

export function useCopyCodes(codes: readonly string[]) {
  const { t } = useTranslation('auth');

  return async () => {
    await navigator.clipboard.writeText(codes.join('\n'));
    toast.success(t('account.twoFactor.copied'));
  };
}
