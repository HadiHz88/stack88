import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { buttonVariants, Text } from '@project-manager/ui';

export function RouteNotFoundFallback() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-xl space-y-4 px-6 py-24 text-center">
      <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="title">
        {t('errors.notFoundTitle')}
      </Text>
      <Text tone="muted" variant="body">
        {t('errors.notFoundBody')}
      </Text>
      <Link className={buttonVariants({ variant: 'outline' })} to="/">
        {t('backHome')}
      </Link>
    </section>
  );
}
