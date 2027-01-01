import { useTranslation } from 'react-i18next';

import { Spinner } from '@project-manager/ui';

export function LoadingScreen() {
  const { t } = useTranslation();

  return (
    <main className="grid min-h-svh place-items-center bg-canvas type-small text-muted">
      <div className="flex items-center gap-2.5">
        <Spinner size="sm" />
        <span>{t('loading')}</span>
      </div>
    </main>
  );
}
