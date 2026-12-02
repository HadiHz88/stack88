import { createFileRoute, Link } from '@tanstack/react-router';

import { ForgotPasswordForm } from '$/features/auth/components/ForgotPasswordForm';
import { useI18n } from '$/lib/i18n';

export const Route = createFileRoute('/_auth/forgot-password')({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{t('auth.forgotPassword.title')}</h1>
        <p className="text-sm text-muted">{t('auth.forgotPassword.subtitle')}</p>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6">
        <ForgotPasswordForm />
      </div>

      <p className="text-center text-sm text-muted">
        <Link className="font-medium text-accent" to="/sign-in">
          {t('auth.forgotPassword.backToSignIn')}
        </Link>
      </p>
    </div>
  );
}
