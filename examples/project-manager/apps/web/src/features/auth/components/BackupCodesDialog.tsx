import { useTranslation } from 'react-i18next';

import { Button, Dialog, DialogActions } from '@project-manager/ui';

import { BackupCodesList } from '$/features/auth/components/BackupCodesList';
import { PasswordConfirmForm } from '$/features/auth/components/PasswordConfirmForm';
import type { useBackupCodesRegenerate } from '$/features/auth/hooks/useBackupCodesRegenerate';

type Props = {
  vm: ReturnType<typeof useBackupCodesRegenerate>;
};

export function BackupCodesDialog({ vm }: Props) {
  const { t } = useTranslation('auth');

  return (
    <Dialog
      description={
        vm.codes === null
          ? t('account.twoFactor.regenerateBody')
          : t('account.twoFactor.backupBody')
      }
      onOpenChange={vm.onOpenChange}
      open={vm.isOpen}
      title={
        vm.codes === null
          ? t('account.twoFactor.regenerateTitle')
          : t('account.twoFactor.backupTitle')
      }
    >
      {vm.codes === null ? (
        <PasswordConfirmForm
          confirmation={vm.password}
          submitLabel={t('account.twoFactor.regenerateConfirm')}
        />
      ) : (
        <div className="space-y-2">
          <BackupCodesList codes={vm.codes} />
          <DialogActions>
            <Button onClick={vm.finish}>{t('account.twoFactor.done')}</Button>
          </DialogActions>
        </div>
      )}
    </Dialog>
  );
}
