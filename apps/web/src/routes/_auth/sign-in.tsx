import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { linkVariants } from '@stack88/ui';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { SignInMethods } from '$/features/auth/components/SignInMethods';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/sign-in')({
  head: () => pageTitle(i18n.t('signIn.title', { ns: 'auth' })),
  component: SignInPage,
});

function SignInPage() {
  const { t } = useTranslation('auth');
  const { redirect } = Route.useSearch();

  return (
    <AuthCard
      footer={
        <>
          {t('signIn.noAccount')}{' '}
          <Link className={linkVariants()} search={{ redirect }} to="/sign-up">
            {t('signIn.createOne')}
          </Link>
        </>
      }
      subtitle={t('signIn.subtitle')}
      title={t('signIn.title')}
    >
      <SignInMethods redirect={redirect} />
    </AuthCard>
  );
}
