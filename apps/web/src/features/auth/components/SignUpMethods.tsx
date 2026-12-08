import { useTranslation } from 'react-i18next';

import { Callout } from '@stack88/ui';

import { PasswordlessSignUpForm } from '$/features/auth/components/PasswordlessSignUpForm';
import { SignUpForm } from '$/features/auth/components/SignUpForm';
import { useAuthMethods } from '$/features/auth/hooks/useAuthMethods';

type Props = {
  redirect: string | undefined;
};

export function SignUpMethods({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const { primary } = useAuthMethods();

  if (primary === null) {
    return <Callout variant="warning">{t('signIn.unavailable')}</Callout>;
  }

  return primary === 'password' ? (
    <SignUpForm redirect={redirect} />
  ) : (
    <PasswordlessSignUpForm method={primary} redirect={redirect} />
  );
}
