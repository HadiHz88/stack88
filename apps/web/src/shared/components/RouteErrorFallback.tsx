import { useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button } from '@stack88/ui';

import { env } from '$/lib/env';
import { isForbiddenError } from '$/shared/utils/error.utils';

import { ErrorRequestId } from './ErrorRequestId';
import { PageMessage } from './PageMessage';
import { RouteForbiddenFallback } from './RouteForbiddenFallback';

export function RouteErrorFallback({ error }: ErrorComponentProps) {
  const { t } = useTranslation();
  const router = useRouter();

  if (isForbiddenError(error)) {
    return <RouteForbiddenFallback />;
  }

  return (
    <PageMessage body={t('errors.pageErrorBody')} title={t('errors.pageErrorTitle')}>
      <ErrorRequestId error={error} />
      {env.isDev ? (
        <pre className="overflow-x-auto rounded-md border border-line bg-surface p-4 text-start type-caption text-muted">
          {error instanceof Error ? error.message : String(error)}
        </pre>
      ) : null}
      <Button onClick={() => void router.invalidate()} variant="outline">
        {t('retry')}
      </Button>
    </PageMessage>
  );
}
