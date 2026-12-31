import { useTranslation } from 'react-i18next';

import { Callout } from '@project-manager/ui';

import { EmailCodeSignInForm } from '$/features/auth/components/EmailCodeSignInForm';
import { MagicLinkSignInForm } from '$/features/auth/components/MagicLinkSignInForm';
import { SignInAlternatives } from '$/features/auth/components/SignInAlternatives';
import { SignInForm } from '$/features/auth/components/SignInForm';
import { useAuthMethods } from '$/features/auth/hooks/useAuthMethods';

type Props = {
  redirect: string | undefined;
};

export function SignInMethods({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const methods = useAuthMethods();

  return (
    <div className="flex flex-col gap-4">
      {methods.primary === 'password' ? <SignInForm redirect={redirect} /> : null}
      {methods.primary === 'email-code' ? <EmailCodeSignInForm redirect={redirect} /> : null}
      {methods.primary === 'magic-link' ? <MagicLinkSignInForm redirect={redirect} /> : null}
      {methods.primary === null ? (
        <Callout variant="warning">{t('signIn.unavailable')}</Callout>
      ) : null}
      <SignInAlternatives methods={methods} redirect={redirect} />
    </div>
  );
}
