import { useQueryClient } from '@tanstack/react-query';
import type { ErrorComponentProps } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button, Text } from '@monostack-kit/ui';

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
        <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="heading">
          {t('errors.sessionLoadTitle')}
        </Text>
        <Text tone="muted" variant="body">
          {t('errors.sessionLoadBody')}
        </Text>
        <Button onClick={handleRetry} variant="outline">
          {t('retry')}
        </Button>
      </div>
    </main>
  );
}
