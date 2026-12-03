import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { ForgotPasswordForm } from '$/features/auth/components/ForgotPasswordForm';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/forgot-password')({
  head: () => pageTitle(i18n.t('forgotPassword.title', { ns: 'auth' })),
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
