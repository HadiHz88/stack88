import type { ErrorComponentProps } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button, Text } from '@monostack-kit/ui';

import { env } from '$/lib/env';

export function RouteErrorFallback({ error, reset }: ErrorComponentProps) {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-xl space-y-4 px-6 py-24 text-center">
      <Text variant="title">{t('errors.pageErrorTitle')}</Text>
      <Text tone="muted" variant="body">
        {t('errors.pageErrorBody')}
      </Text>
      {env.isDev ? (
        <pre className="overflow-x-auto rounded-md border border-line bg-surface p-4 text-start text-xs text-muted">
          {error instanceof Error ? error.message : String(error)}
        </pre>
      ) : null}
      <Button onClick={reset} variant="outline">
        {t('retry')}
      </Button>
    </section>
  );
}
