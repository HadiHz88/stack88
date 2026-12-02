import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ForgotPasswordForm } from '$/features/auth/components/ForgotPasswordForm';

export const Route = createFileRoute('/_auth/forgot-password')({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { t } = useTranslation('auth');

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{t('forgotPassword.title')}</h1>
        <p className="text-sm text-muted">{t('forgotPassword.subtitle')}</p>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6">
        <ForgotPasswordForm />
      </div>

      <p className="text-center text-sm text-muted">
        <Link className="font-medium text-accent" to="/sign-in">
          {t('forgotPassword.backToSignIn')}
        </Link>
      </p>
    </div>
  );
}
