import { createFileRoute, Link } from '@tanstack/react-router';

import { SignUpForm } from '$/features/auth/components/SignUpForm';
import { useI18n } from '$/lib/i18n';

export const Route = createFileRoute('/_auth/sign-up')({
  component: SignUpPage,
});

function SignUpPage() {
  const { t } = useI18n();
  const { redirect } = Route.useSearch();

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{t('auth.signUp.title')}</h1>
        <p className="text-sm text-muted">{t('auth.signUp.subtitle')}</p>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6">
        <SignUpForm redirect={redirect} />
      </div>

      <p className="text-center text-sm text-muted">
        {t('auth.signUp.hasAccount')}{' '}
        <Link className="font-medium text-accent" search={{ redirect }} to="/sign-in">
          {t('auth.signUp.signIn')}
        </Link>
      </p>
    </div>
  );
}
