import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { buttonVariants } from '@stack88/ui';

import { PageMessage } from './PageMessage';

export function RouteForbiddenFallback() {
  const { t } = useTranslation();

  return (
    <PageMessage body={t('errors.forbiddenBody')} title={t('errors.forbiddenTitle')}>
      <Link className={buttonVariants({ variant: 'outline' })} to="/">
        {t('backHome')}
      </Link>
    </PageMessage>
  );
}
