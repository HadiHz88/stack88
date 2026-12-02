import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { ResetPasswordForm } from '$/features/auth/components/ResetPasswordForm';

export const Route = createFileRoute('/_auth/reset-password')({
  component: ResetPasswordPage,
  validateSearch: z.object({
    token: z.string().min(1).optional().catch(undefined),
    error: z.string().optional().catch(undefined),
  }),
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
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{t('resetPassword.title')}</h1>
        <p className="text-sm text-muted">{t('resetPassword.subtitle')}</p>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6">
        <ResetPasswordForm token={token} />
      </div>
    </div>
  );
}
