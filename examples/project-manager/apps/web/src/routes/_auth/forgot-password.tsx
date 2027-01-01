import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { linkVariants } from '@project-manager/ui';
import { ArrowLeftIcon } from '@project-manager/ui/icons';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { ForgotPasswordForm } from '$/features/auth/components/ForgotPasswordForm';
import { requireAuthMethod } from '$/features/auth/utils/auth-route.utils';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/forgot-password')({
  beforeLoad: ({ context }) => requireAuthMethod(context.authConfig, 'password'),
  head: () => pageTitle(i18n.t('forgotPassword.title', { ns: 'auth' })),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { t } = useTranslation('auth');

  return (
    <AuthCard
      footer={
        <Link className={linkVariants()} to="/sign-in">
          <ArrowLeftIcon aria-hidden="true" className="size-4 rtl:-scale-x-100" />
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
