import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { buttonVariants } from '@project-manager/ui';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { AuthHeading } from '$/features/auth/components/AuthHeading';
import { ResetPasswordForm } from '$/features/auth/components/ResetPasswordForm';
import { resetPasswordSearchSchema } from '$/features/auth/model/auth.schema';
import { requireAuthMethod } from '$/features/auth/utils/auth-route.utils';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/reset-password')({
  beforeLoad: ({ context }) => requireAuthMethod(context.authConfig, 'password'),
  head: () => pageTitle(i18n.t('resetPassword.title', { ns: 'auth' })),
  component: ResetPasswordPage,
  validateSearch: resetPasswordSearchSchema,
});

function ResetPasswordPage() {
  const { t } = useTranslation('auth');
  const { token, error } = Route.useSearch();

  if (!token || error) {
    return (
      <div className="space-y-6">
        <AuthHeading
          subtitle={t('resetPassword.missingTokenBody')}
          title={t('resetPassword.missingTokenTitle')}
        />
        <Link className={buttonVariants({ variant: 'primary' })} to="/forgot-password">
          {t('resetPassword.requestNewLink')}
        </Link>
      </div>
    );
  }

  return (
    <AuthCard subtitle={t('resetPassword.subtitle')} title={t('resetPassword.title')}>
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
