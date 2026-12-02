import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { SignInForm } from '$/features/auth/components/SignInForm';

export const Route = createFileRoute('/_auth/sign-in')({
  component: SignInPage,
});

function SignInPage() {
  const { t } = useTranslation('auth');
  const { redirect } = Route.useSearch();

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{t('signIn.title')}</h1>
        <p className="text-sm text-muted">{t('signIn.subtitle')}</p>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6">
        <SignInForm redirect={redirect} />
      </div>

      <p className="text-center text-sm text-muted">
        {t('signIn.noAccount')}{' '}
        <Link className="font-medium text-accent" search={{ redirect }} to="/sign-up">
          {t('signIn.createOne')}
        </Link>
      </p>
    </div>
  );
}
