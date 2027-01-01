import { useTranslation } from 'react-i18next';

import { Card, Spinner, Text } from '@project-manager/ui';

export function LoadingCard() {
  const { t } = useTranslation();

  return (
    <Card className="flex items-center gap-2">
      <Spinner size="sm" />
      <Text tone="muted">{t('loading')}</Text>
    </Card>
  );
}
