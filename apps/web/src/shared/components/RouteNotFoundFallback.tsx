import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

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
