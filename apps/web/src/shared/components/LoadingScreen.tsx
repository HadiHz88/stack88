import { useTranslation } from 'react-i18next';

export function LoadingScreen() {
  const { t } = useTranslation();

  return (
    <main className="grid min-h-svh place-items-center bg-canvas text-sm text-muted">
      {t('loading')}
    </main>
  );
}
