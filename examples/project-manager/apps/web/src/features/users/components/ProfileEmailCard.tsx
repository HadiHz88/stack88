import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Card, Dialog, Text } from '@project-manager/ui';

import { EmailChangeSteps } from '$/features/users/components/EmailChangeSteps';

type Props = {
  email: string;
};

export function ProfileEmailCard({ email }: Props) {
  const { t } = useTranslation('users');
  const [isOpen, setOpen] = useState(false);

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-0 flex-1 space-y-1">
          <Text render={<p />} variant="label">
            {t('profile.email')}
          </Text>
          <Text className="break-all" render={<p />} variant="caption">
            <bdi>{email}</bdi>
          </Text>
        </div>
        <Button onClick={() => setOpen(true)} size="sm" variant="outline">
          {t('email.change')}
        </Button>
      </div>
      <Dialog
        description={t('email.body')}
        onOpenChange={setOpen}
        open={isOpen}
        title={t('email.title')}
      >
        <EmailChangeSteps onChanged={() => setOpen(false)} />
      </Dialog>
    </Card>
  );
}
