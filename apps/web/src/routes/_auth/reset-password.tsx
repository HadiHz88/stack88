import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { ResetPasswordForm } from '$/features/auth/components/ResetPasswordForm';
import { resetPasswordSearchSchema } from '$/features/auth/model/auth.schema';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/reset-password')({
  head: () => pageTitle(i18n.t('resetPassword.title', { ns: 'auth' })),
  component: ResetPasswordPage,
  validateSearch: resetPasswordSearchSchema,
});

function ResetPasswordPage() {
  const { t } = useTranslation('auth');
  const { token, error } = Route.useSearch();

  if (!token || error) {
    return (
      <div className="space-y-6 text-center">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">
            {t('resetPassword.missingTokenTitle')}
          </h1>
          <p className="text-sm text-muted">{t('resetPassword.missingTokenBody')}</p>
        </div>
        <Link
          className="inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-white"
          to="/forgot-password"
        >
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
