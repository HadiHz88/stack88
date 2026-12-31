import { useTranslation } from 'react-i18next';

import { Dialog } from '@project-manager/ui';

import { PasswordConfirmForm } from '$/features/auth/components/PasswordConfirmForm';
import type { useTwoFactorDisable } from '$/features/auth/hooks/useTwoFactorDisable';

type Props = {
  vm: ReturnType<typeof useTwoFactorDisable>;
};

export function TwoFactorDisableDialog({ vm }: Props) {
  const { t } = useTranslation('auth');

  return (
    <Dialog
      description={t('account.twoFactor.disableBody')}
      onOpenChange={vm.onOpenChange}
      open={vm.isOpen}
      title={t('account.twoFactor.disableTitle')}
    >
      <PasswordConfirmForm
        confirmation={vm.password}
        submitLabel={t('account.twoFactor.disableConfirm')}
        tone="danger"
      />
    </Dialog>
  );
}
