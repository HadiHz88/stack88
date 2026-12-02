import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { SignInForm } from '$/features/auth/components/SignInForm';

export const Route = createFileRoute('/_auth/sign-in')({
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
          <Link className="font-medium text-accent" search={{ redirect }} to="/sign-up">
            {t('signIn.createOne')}
          </Link>
        </>
      }
      subtitle={t('signIn.subtitle')}
      title={t('signIn.title')}
    >
      <SignInForm redirect={redirect} />
    </AuthCard>
  );
}
