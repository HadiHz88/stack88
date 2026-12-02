import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { ForgotPasswordForm } from '$/features/auth/components/ForgotPasswordForm';

export const Route = createFileRoute('/_auth/forgot-password')({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { t } = useTranslation('auth');

  return (
    <AuthCard
      footer={
        <Link className="font-medium text-accent" to="/sign-in">
          {t('forgotPassword.backToSignIn')}
        </Link>
      }
      subtitle={t('forgotPassword.subtitle')}
      title={t('forgotPassword.title')}
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
