import { useTranslation } from 'react-i18next';

import { Badge, Button, Card, Text } from '@project-manager/ui';
import { ShieldCheckIcon } from '@project-manager/ui/icons';

import { BackupCodesDialog } from '$/features/auth/components/BackupCodesDialog';
import { TwoFactorDisableDialog } from '$/features/auth/components/TwoFactorDisableDialog';
import { TwoFactorEnableDialog } from '$/features/auth/components/TwoFactorEnableDialog';
import { useTwoFactorSettings } from '$/features/auth/hooks/useTwoFactorSettings';

export function TwoFactorCard() {
  const { t } = useTranslation('auth');
  const vm = useTwoFactorSettings();

  return (
    <Card padding="none">
      <div className="flex items-start gap-4 p-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-surface-subtle text-muted">
          <ShieldCheckIcon aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Text variant="label">{t('account.twoFactor.app')}</Text>
            {vm.isEnabled ? (
              <Badge variant="success">{t('account.twoFactor.enabled')}</Badge>
            ) : (
              <Badge>{t('account.twoFactor.disabled')}</Badge>
            )}
          </div>
          <Text variant="caption">
            {vm.isEnabled
              ? t('account.twoFactor.enabledBody')
              : t('account.twoFactor.disabledBody')}
          </Text>
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-3">
        {vm.isEnabled ? (
          <>
            <Button onClick={vm.backupCodes.open} size="sm" variant="ghost">
              {t('account.twoFactor.regenerate')}
            </Button>
            <Button onClick={vm.disable.open} size="sm" variant="outline">
              {t('account.twoFactor.disable')}
            </Button>
          </>
        ) : null}
        {!vm.isEnabled && vm.needsPassword ? (
          <Text variant="caption">{t('account.twoFactor.needsPassword')}</Text>
        ) : null}
        {!vm.isEnabled && !vm.needsPassword ? (
          <Button onClick={vm.enable.open} size="sm">
            {t('account.twoFactor.enable')}
          </Button>
        ) : null}
      </div>
      <TwoFactorEnableDialog vm={vm.enable} />
      <TwoFactorDisableDialog vm={vm.disable} />
      <BackupCodesDialog vm={vm.backupCodes} />
    </Card>
  );
}
