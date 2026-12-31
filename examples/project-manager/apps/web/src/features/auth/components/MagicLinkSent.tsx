import { useTranslation } from 'react-i18next';

import { Button, Text } from '@project-manager/ui';

type Props = {
  email: string;
  onChangeEmail: () => void;
};

export function MagicLinkSent({ email, onChangeEmail }: Props) {
  const { t } = useTranslation('auth');

  return (
    <output className="flex flex-col items-start gap-2">
      <Text variant="label">{t('signInLink.sentTitle')}</Text>
      <Text tone="muted" variant="body">
        {t('signInLink.sentBody', { email })}
      </Text>
      <Button onClick={onChangeEmail} size="sm" variant="ghost">
        {t('signInLink.changeEmail')}
      </Button>
    </output>
  );
}
