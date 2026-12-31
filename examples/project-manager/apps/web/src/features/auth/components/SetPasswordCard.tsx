import { useTranslation } from 'react-i18next';

import { Button, Callout, Card, Text } from '@project-manager/ui';

import { useSetPassword } from '$/features/auth/hooks/useSetPassword';

export function SetPasswordCard() {
  const { t } = useTranslation('auth');
  const { email, send, isPending, isSent, errorMessage } = useSetPassword();

  return (
    <Card padding="none">
      <div className="flex flex-col gap-4 p-6">
        <Text tone="muted">{t('account.password.none')}</Text>
        {isSent ? (
          <Callout variant="success">{t('account.password.linkSent', { email })}</Callout>
        ) : null}
        {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
      </div>
      <div className="flex justify-end border-t border-line px-6 py-3">
        <Button loading={isPending} onClick={send} variant="outline">
          {t('account.password.sendLink')}
        </Button>
      </div>
    </Card>
  );
}
