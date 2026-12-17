import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button, Text } from '@stack88/ui';

import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';

export function SessionErrorFallback() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const router = useRouter();

  async function handleRetry() {
    await queryClient.resetQueries({ queryKey: AUTH_QUERY_KEYS.SESSION });
    await router.invalidate();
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
        <Button onClick={() => void handleRetry()} variant="outline">
          {t('retry')}
        </Button>
      </div>
    </main>
  );
}
