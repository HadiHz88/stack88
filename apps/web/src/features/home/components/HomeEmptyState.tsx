import { useTranslation } from 'react-i18next';

import { Text } from '@stack88/ui';

export function HomeEmptyState() {
  const { t } = useTranslation();

  return (
    <div className="space-y-2 rounded-xl border border-dashed border-line-strong px-6 py-20 text-center">
      <Text render={(props) => <h2 {...props}>{props.children}</h2>} variant="heading">
        {t('homeEmpty.title')}
      </Text>
      <Text tone="muted" variant="body">
        {t('homeEmpty.body')}
      </Text>
    </div>
  );
}
