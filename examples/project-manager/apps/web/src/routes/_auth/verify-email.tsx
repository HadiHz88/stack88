import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { buttonVariants } from '@project-manager/ui';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { AuthHeading } from '$/features/auth/components/AuthHeading';
import { VerifyEmailForm } from '$/features/auth/components/VerifyEmailForm';
import { verifyEmailSearchSchema } from '$/features/auth/model/auth.schema';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/verify-email')({
  head: () => pageTitle(i18n.t('verifyEmail.title', { ns: 'auth' })),
  component: VerifyEmailPage,
  validateSearch: verifyEmailSearchSchema,
});

function VerifyEmailPage() {
  const { t } = useTranslation('auth');
  const { email, redirect } = Route.useSearch();

  if (email === undefined) {
    return (
      <div className="space-y-6">
        <AuthHeading
          subtitle={t('verifyEmail.missingEmailBody')}
          title={t('verifyEmail.missingEmailTitle')}
        />
        <Link className={buttonVariants({ variant: 'primary' })} to="/sign-in">
          {t('signUp.signIn')}
        </Link>
      </div>
    );
  }

  return (
    <AuthCard subtitle={t('verifyEmail.subtitle', { email })} title={t('verifyEmail.title')}>
      <VerifyEmailForm email={email} redirect={redirect} />
    </AuthCard>
  );
}
