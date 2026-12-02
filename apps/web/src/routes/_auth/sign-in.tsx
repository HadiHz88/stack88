import { createFileRoute, Link } from '@tanstack/react-router';

import { SignInForm } from '$/features/auth/components/SignInForm';
import { useI18n } from '$/lib/i18n';

export const Route = createFileRoute('/_auth/sign-in')({
  component: SignInPage,
});

function SignInPage() {
  const { t } = useI18n();
  const { redirect } = Route.useSearch();

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{t('auth.signIn.title')}</h1>
        <p className="text-sm text-muted">{t('auth.signIn.subtitle')}</p>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6">
        <SignInForm redirect={redirect} />
      </div>

      <p className="text-center text-sm text-muted">
        {t('auth.signIn.noAccount')}{' '}
        <Link className="font-medium text-accent" search={{ redirect }} to="/sign-up">
          {t('auth.signIn.createOne')}
        </Link>
      </p>
    </div>
  );
}
