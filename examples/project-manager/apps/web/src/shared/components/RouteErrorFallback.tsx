import { useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button, Text } from '@project-manager/ui';

import { env } from '$/lib/env';

import { ErrorRequestId } from './ErrorRequestId';

export function RouteErrorFallback({ error }: ErrorComponentProps) {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <section className="mx-auto max-w-xl space-y-4 px-6 py-24 text-center">
      <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="title">
        {t('errors.pageErrorTitle')}
      </Text>
      <Text tone="muted" variant="body">
        {t('errors.pageErrorBody')}
      </Text>
      <ErrorRequestId error={error} />
      {env.isDev ? (
        <pre className="overflow-x-auto rounded-md border border-line bg-surface p-4 text-start type-caption text-muted">
          {error instanceof Error ? error.message : String(error)}
        </pre>
      ) : null}
      <Button onClick={() => void router.invalidate()} variant="outline">
        {t('retry')}
      </Button>
    </section>
  );
}
