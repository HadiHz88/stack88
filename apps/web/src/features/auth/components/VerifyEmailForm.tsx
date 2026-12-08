import { useTranslation } from 'react-i18next';

import { CodeForm } from '$/features/auth/components/CodeForm';
import { useVerifyEmailSignIn } from '$/features/auth/hooks/useVerifyEmailSignIn';

type Props = {
  email: string;
  redirect: string | undefined;
};

export function VerifyEmailForm({ email, redirect }: Props) {
  const { t } = useTranslation('auth');
  const { resend, isResending, ...verification } = useVerifyEmailSignIn(email, redirect);

  return (
    <CodeForm
      isResending={isResending}
      onResend={resend}
      pendingLabel={t('verifyEmail.submitting')}
      submitLabel={t('verifyEmail.submit')}
      verification={verification}
    />
  );
}
