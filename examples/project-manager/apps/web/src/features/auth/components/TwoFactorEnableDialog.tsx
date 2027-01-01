import { useTranslation } from 'react-i18next';

import { Button, Dialog, DialogActions } from '@project-manager/ui';

import { BackupCodesList } from '$/features/auth/components/BackupCodesList';
import { CodeForm } from '$/features/auth/components/CodeForm';
import { PasswordConfirmForm } from '$/features/auth/components/PasswordConfirmForm';
import { TotpQrCode } from '$/features/auth/components/TotpQrCode';
import type { useTwoFactorEnable } from '$/features/auth/hooks/useTwoFactorEnable';
import { TWO_FACTOR_ENABLE_STEP_COPY } from '$/features/auth/model/two-factor.constants';

type Props = {
  vm: ReturnType<typeof useTwoFactorEnable>;
};

export function TwoFactorEnableDialog({ vm }: Props) {
  const { t } = useTranslation('auth');
  const copy = TWO_FACTOR_ENABLE_STEP_COPY[vm.step];

  return (
    <Dialog
      description={t(copy.body)}
      onOpenChange={vm.onOpenChange}
      open={vm.isOpen}
      title={t(copy.title)}
    >
      {vm.step === 'password' ? (
        <PasswordConfirmForm
          confirmation={vm.password}
          submitLabel={t('account.twoFactor.continue')}
        />
      ) : null}

      {vm.step === 'scan' && vm.setup !== null ? (
        <div className="space-y-6">
          <TotpQrCode uri={vm.setup.totpURI} />
          <CodeForm
            pendingLabel={t('account.twoFactor.verifying')}
            submitLabel={t('account.twoFactor.verify')}
            verification={vm.verification}
          />
        </div>
      ) : null}

      {vm.step === 'backupCodes' && vm.setup !== null ? (
        <div className="space-y-2">
          <BackupCodesList codes={vm.setup.backupCodes} />
          <DialogActions>
            <Button onClick={vm.finish}>{t('account.twoFactor.done')}</Button>
          </DialogActions>
        </div>
      ) : null}
    </Dialog>
  );
}
