import { useQueryClient } from '@tanstack/react-query';
import { useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button } from '@stack88/ui';

import { AUTH_QUERY_KEYS } from '$/features/auth/model/auth.constants';
import { ErrorRequestId } from '$/shared/components/ErrorRequestId';
import { FullScreen } from '$/shared/components/layout/FullScreen';
import { PageMessage } from '$/shared/components/PageMessage';

export function SessionErrorFallback({ error }: ErrorComponentProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const router = useRouter();

  async function handleRetry() {
    await queryClient.resetQueries({ queryKey: AUTH_QUERY_KEYS.SESSION });
    await router.invalidate();
  }

  return (
    <FullScreen>
      <PageMessage body={t('errors.sessionLoadBody')} title={t('errors.sessionLoadTitle')}>
        <ErrorRequestId error={error} />
        <Button onClick={() => void handleRetry()} variant="outline">
          {t('retry')}
        </Button>
      </PageMessage>
    </FullScreen>
  );
}
