import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, ConfirmDialog, Text } from '@project-manager/ui';
import { PlusIcon } from '@project-manager/ui/icons';

import { AddPasskeyDialog } from '$/features/auth/components/AddPasskeyDialog';
import { PasskeyRow } from '$/features/auth/components/PasskeyRow';
import { usePasskeys } from '$/features/auth/hooks/usePasskeys';
import { LoadingCard } from '$/shared/components/LoadingCard';

export function PasskeysCard() {
  const { t } = useTranslation('auth');
  const { t: tCommon } = useTranslation();
  const vm = usePasskeys();

  if (vm.isPending) {
    return <LoadingCard />;
  }

  if (vm.isError) {
    return (
      <Card>
        <Callout variant="danger">{t('account.passkeys.loadError')}</Callout>
      </Card>
    );
  }

  return (
    <Card padding="none">
      {vm.passkeys.length === 0 ? (
        <Text className="p-6" tone="muted">
          {t('account.passkeys.empty')}
        </Text>
      ) : (
        <ul className="divide-y divide-line">
          {vm.passkeys.map((passkey) => (
            <PasskeyRow key={passkey.id} onDelete={vm.remove.ask} passkey={passkey} />
          ))}
        </ul>
      )}
      <div className="flex items-center justify-end gap-3 border-t border-line px-6 py-3">
        {vm.isSupported ? (
          <Button onClick={() => vm.add.onOpenChange(true)} size="sm" variant="outline">
            <PlusIcon aria-hidden="true" className="size-4" />
            {t('account.passkeys.add')}
          </Button>
        ) : (
          <Text variant="caption">{t('account.passkeys.unsupported')}</Text>
        )}
      </div>
      <AddPasskeyDialog vm={vm.add} />
      <ConfirmDialog
        cancelLabel={tCommon('cancel')}
        confirmLabel={t('account.passkeys.deleteConfirm')}
        description={t('account.passkeys.deleteBody', {
          name: vm.remove.target?.name ?? t('account.passkeys.unnamed'),
        })}
        loading={vm.remove.isPending}
        onConfirm={vm.remove.confirm}
        onOpenChange={vm.remove.onOpenChange}
        open={vm.remove.target !== null}
        title={t('account.passkeys.deleteTitle')}
        tone="danger"
      />
    </Card>
  );
}
