import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { buttonVariants } from '@stack88/ui';

import { PageMessage } from './PageMessage';

export function RouteNotFoundFallback() {
  const { t } = useTranslation();

  return (
    <PageMessage body={t('errors.notFoundBody')} title={t('errors.notFoundTitle')}>
      <Link className={buttonVariants({ variant: 'outline' })} to="/">
        {t('backHome')}
      </Link>
    </PageMessage>
  );
}
