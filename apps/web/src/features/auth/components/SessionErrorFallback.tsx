import { useQueryClient } from '@tanstack/react-query';
import type { ErrorComponentProps } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';

export function SessionErrorFallback({ reset }: ErrorComponentProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  function handleRetry() {
    void queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.SESSION });
    reset();
  }

  return (
    <main className="grid min-h-svh place-items-center bg-canvas px-6 text-ink">
      <div className="max-w-sm space-y-4 text-center">
        <h1 className="font-semibold tracking-tight">{t('errors.sessionLoadTitle')}</h1>
        <p className="text-sm text-muted">{t('errors.sessionLoadBody')}</p>
        <button
          className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium"
          onClick={handleRetry}
          type="button"
        >
          {t('retry')}
        </button>
      </div>
    </main>
  );
}
