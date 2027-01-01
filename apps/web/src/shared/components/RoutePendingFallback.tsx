import { useTranslation } from 'react-i18next';

import { Spinner, Text } from '@stack88/ui';

export function RoutePendingFallback() {
  const { t } = useTranslation();

  return (
    <output className="flex items-center justify-center gap-2.5 py-24 text-muted">
      <Spinner size="sm" />
      <Text render={(props) => <span {...props}>{props.children}</span>} tone="muted">
        {t('loading')}
      </Text>
    </output>
  );
}
