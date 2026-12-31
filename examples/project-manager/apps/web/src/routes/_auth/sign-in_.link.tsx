import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Callout, linkVariants } from '@project-manager/ui';
import { ArrowLeftIcon } from '@project-manager/ui/icons';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { MagicLinkSignInForm } from '$/features/auth/components/MagicLinkSignInForm';
import { signInErrorSearchSchema } from '$/features/auth/model/auth.schema';
import { continueToTwoFactor, requireAuthMethod } from '$/features/auth/utils/auth-route.utils';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/sign-in_/link')({
  validateSearch: signInErrorSearchSchema,
  beforeLoad: ({ context, search }) => {
    requireAuthMethod(context.authConfig, 'magic-link');
    continueToTwoFactor(search);
  },
  head: () => pageTitle(i18n.t('signInLink.title', { ns: 'auth' })),
  component: SignInLinkPage,
});

function SignInLinkPage() {
  const { t } = useTranslation('auth');
  const { redirect, error } = Route.useSearch();

  return (
    <AuthCard
      footer={
        <Link className={linkVariants()} search={{ redirect }} to="/sign-in">
          <ArrowLeftIcon aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          {t('signInCode.backToSignIn')}
        </Link>
      }
      subtitle={t('signInLink.subtitle')}
      title={t('signInLink.title')}
    >
      <div className="flex flex-col gap-4">
        {error === undefined ? null : (
          <Callout variant="danger">{t('signInLink.linkError')}</Callout>
        )}
        <MagicLinkSignInForm redirect={redirect} />
      </div>
    </AuthCard>
  );
}
