import { Link, type ErrorComponentProps } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

export function RouteErrorFallback({ error, reset }: ErrorComponentProps) {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-xl space-y-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{t('errors.pageErrorTitle')}</h1>
      <p className="leading-7 text-muted">{t('errors.pageErrorBody')}</p>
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
        {t('retry')}
      </button>
    </section>
  );
}

export function RouteNotFoundFallback() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-xl space-y-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{t('errors.notFoundTitle')}</h1>
      <p className="leading-7 text-muted">{t('errors.notFoundBody')}</p>
      <Link className="text-sm font-medium text-accent" to="/">
        {t('backHome')}
      </Link>
    </section>
  );
}
