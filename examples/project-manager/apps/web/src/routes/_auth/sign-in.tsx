import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Callout, linkVariants } from '@project-manager/ui';

import { AuthCard } from '$/features/auth/components/AuthCard';
import { SignInMethods } from '$/features/auth/components/SignInMethods';
import { signInErrorSearchSchema } from '$/features/auth/model/auth.schema';
import { socialErrorKey } from '$/features/auth/utils/auth-errors.utils';
import { continueToTwoFactor } from '$/features/auth/utils/auth-route.utils';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_auth/sign-in')({
  validateSearch: signInErrorSearchSchema,
  beforeLoad: ({ search }) => continueToTwoFactor(search),
  head: () => pageTitle(i18n.t('signIn.title', { ns: 'auth' })),
  component: SignInPage,
});

function SignInPage() {
  const { t } = useTranslation('auth');
  const { redirect, error } = Route.useSearch();
  const errorKey = socialErrorKey(error);

  return (
    <AuthCard
      footer={
        <>
          {t('signIn.noAccount')}{' '}
          <Link className={linkVariants()} search={{ redirect }} to="/sign-up">
            {t('signIn.createOne')}
          </Link>
        </>
      }
      subtitle={t('signIn.subtitle')}
      title={t('signIn.title')}
    >
      <div className="flex flex-col gap-4">
        {errorKey === undefined ? null : <Callout variant="danger">{t(errorKey)}</Callout>}
        <SignInMethods redirect={redirect} />
      </div>
    </AuthCard>
  );
}
