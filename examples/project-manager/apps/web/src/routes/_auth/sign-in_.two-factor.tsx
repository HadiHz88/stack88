import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { linkVariants } from '@project-manager/ui';
import { ArrowLeftIcon } from '@project-manager/ui/icons';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { TwoFactorChallengeForm } from '$/features/auth/components/TwoFactorChallengeForm';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/sign-in_/two-factor')({
  head: () => pageTitle(i18n.t('twoFactor.title', { ns: 'auth' })),
  component: TwoFactorPage,
});

function TwoFactorPage() {
  const { t } = useTranslation('auth');
  const { redirect } = Route.useSearch();

  return (
    <AuthCard
      footer={
        <Link className={linkVariants()} search={{ redirect }} to="/sign-in">
          <ArrowLeftIcon aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          {t('signInCode.backToSignIn')}
        </Link>
      }
      subtitle={t('twoFactor.subtitle')}
      title={t('twoFactor.title')}
    >
      <TwoFactorChallengeForm redirect={redirect} />
    </AuthCard>
  );
}
