import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { SignUpForm } from '$/features/auth/components/SignUpForm';

export const Route = createFileRoute('/_auth/sign-up')({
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
          <Link className="font-medium text-accent" search={{ redirect }} to="/sign-in">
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
