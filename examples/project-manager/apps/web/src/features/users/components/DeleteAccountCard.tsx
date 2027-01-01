import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Card, Dialog, Text } from '@project-manager/ui';

import { DeleteAccountForm } from '$/features/users/components/DeleteAccountForm';
import { IdentityGate } from '$/features/users/components/IdentityGate';

export function DeleteAccountCard() {
  const { t } = useTranslation('users');
  const [isOpen, setOpen] = useState(false);

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-4">
        <Text className="min-w-0 flex-1 basis-64" render={<p />} variant="caption">
          {t('delete.warning')}
        </Text>
        <Button onClick={() => setOpen(true)} size="sm" variant="danger">
          {t('delete.open')}
        </Button>
      </div>
      <Dialog
        description={t('delete.body')}
        onOpenChange={setOpen}
        open={isOpen}
        title={t('delete.confirmTitle')}
      >
        <IdentityGate>
          {(requirement) => <DeleteAccountForm requirement={requirement} />}
        </IdentityGate>
      </Dialog>
    </Card>
  );
}
