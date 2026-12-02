import { createFileRoute, Link } from '@tanstack/react-router';
import { z } from 'zod';

import { ResetPasswordForm } from '$/features/auth/components/ResetPasswordForm';
import { useI18n } from '$/lib/i18n';

export const Route = createFileRoute('/_auth/reset-password')({
  component: ResetPasswordPage,
  validateSearch: z.object({
    token: z.string().min(1).optional().catch(undefined),
    error: z.string().optional().catch(undefined),
  }),
});

function ResetPasswordPage() {
  const { t } = useI18n();
  const { token, error } = Route.useSearch();

  if (!token || error) {
    return (
      <div className="space-y-6 text-center">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight">
            {t('auth.resetPassword.missingTokenTitle')}
          </h1>
          <p className="text-sm text-muted">{t('auth.resetPassword.missingTokenBody')}</p>
        </div>
        <Link
          className="inline-block rounded-md bg-accent px-4 py-2 text-sm font-medium text-white"
          to="/forgot-password"
        >
          {t('auth.resetPassword.requestNewLink')}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{t('auth.resetPassword.title')}</h1>
        <p className="text-sm text-muted">{t('auth.resetPassword.subtitle')}</p>
      </div>

      <div className="rounded-lg border border-line bg-surface p-6">
        <ResetPasswordForm token={token} />
      </div>
    </div>
  );
}
