import { useTranslation } from 'react-i18next';

import { Callout, LabelledSeparator } from '@project-manager/ui';

import { PasswordlessSignUpForm } from '$/features/auth/components/PasswordlessSignUpForm';
import { SignUpForm } from '$/features/auth/components/SignUpForm';
import { SocialSignInButtons } from '$/features/auth/components/SocialSignInButtons';
import { useAuthMethods } from '$/features/auth/hooks/useAuthMethods';

type Props = {
  redirect: string | undefined;
};

export function SignUpMethods({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const { primary, socialProviders } = useAuthMethods();

  if (primary === null) {
    return <Callout variant="warning">{t('signIn.unavailable')}</Callout>;
  }

  return (
    <div className="flex flex-col gap-4">
      {primary === 'password' ? (
        <SignUpForm redirect={redirect} />
      ) : (
        <PasswordlessSignUpForm method={primary} redirect={redirect} />
      )}
      {socialProviders.length === 0 ? null : (
        <div className="flex flex-col gap-3">
          <LabelledSeparator>{t('signIn.or')}</LabelledSeparator>
          <SocialSignInButtons providers={socialProviders} redirect={redirect} />
        </div>
      )}
    </div>
  );
}
