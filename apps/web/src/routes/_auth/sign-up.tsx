import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { linkVariants } from '@monostack-kit/ui';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { SignUpForm } from '$/features/auth/components/SignUpForm';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/sign-up')({
  head: () => pageTitle(i18n.t('signUp.title', { ns: 'auth' })),
  component: SignUpPage,
});

function SignUpPage() {
  const { t } = useTranslation('auth');
  const { redirect } = Route.useSearch();

  return (
    <AuthCard
      footer={
        <>
          {t('signUp.hasAccount')}{' '}
          <Link className={linkVariants()} search={{ redirect }} to="/sign-in">
            {t('signUp.signIn')}
          </Link>
        </>
      }
      subtitle={t('signUp.subtitle')}
      title={t('signUp.title')}
    >
      <SignUpForm redirect={redirect} />
    </AuthCard>
  );
}
