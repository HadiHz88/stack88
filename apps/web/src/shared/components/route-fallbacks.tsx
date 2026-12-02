import { Link, type ErrorComponentProps } from '@tanstack/react-router';

import { useI18n } from '$/lib/i18n';

export function RouteErrorFallback({ error, reset }: ErrorComponentProps) {
  const { t } = useI18n();

  return (
    <section className="mx-auto max-w-xl space-y-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{t('common.errors.pageErrorTitle')}</h1>
      <p className="leading-7 text-muted">{t('common.errors.pageErrorBody')}</p>
      {import.meta.env.DEV ? (
        <pre className="overflow-x-auto rounded-md border border-line bg-surface p-4 text-left text-xs text-muted">
          {error instanceof Error ? error.message : String(error)}
        </pre>
      ) : null}
      <button
        className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium"
        onClick={reset}
        type="button"
      >
        {t('common.retry')}
      </button>
    </section>
  );
}

export function RouteNotFoundFallback() {
  const { t } = useI18n();

  return (
    <section className="mx-auto max-w-xl space-y-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{t('common.errors.notFoundTitle')}</h1>
      <p className="leading-7 text-muted">{t('common.errors.notFoundBody')}</p>
      <Link className="text-sm font-medium text-accent" to="/">
        {t('common.backHome')}
      </Link>
    </section>
  );
}
