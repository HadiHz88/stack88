import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { linkVariants } from '@project-manager/ui';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { SignUpMethods } from '$/features/auth/components/SignUpMethods';
import { useAuthMethods } from '$/features/auth/hooks/useAuthMethods';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/sign-up')({
  head: () => pageTitle(i18n.t('signUp.title', { ns: 'auth' })),
  component: SignUpPage,
});

function SignUpPage() {
  const { t } = useTranslation('auth');
  const { redirect } = Route.useSearch();
  const { password } = useAuthMethods();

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
      subtitle={password ? t('signUp.subtitle') : t('signUp.passwordlessSubtitle')}
      title={t('signUp.title')}
    >
      <SignUpMethods redirect={redirect} />
    </AuthCard>
  );
}
