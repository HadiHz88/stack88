import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { SignUpForm } from '$/features/auth/components/SignUpForm';

export const Route = createFileRoute('/_auth/sign-up')({
  component: SignUpPage,
});

function SignUpPage() {
  const { t } = useTranslation('auth');
  const { redirect } = Route.useSearch();

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{t('signUp.title')}</h1>
        <p className="text-sm text-muted">{t('signUp.subtitle')}</p>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6">
        <SignUpForm redirect={redirect} />
      </div>

      <p className="text-center text-sm text-muted">
        {t('signUp.hasAccount')}{' '}
        <Link className="font-medium text-accent" search={{ redirect }} to="/sign-in">
          {t('signUp.signIn')}
        </Link>
      </p>
    </div>
  );
}
