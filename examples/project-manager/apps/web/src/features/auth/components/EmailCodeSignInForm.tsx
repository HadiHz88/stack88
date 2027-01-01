import { useTranslation } from 'react-i18next';

import { EmailCodeVerifyForm } from '$/features/auth/components/EmailCodeVerifyForm';
import { EmailStepForm } from '$/features/auth/components/EmailStepForm';
import { useSendSignInCode } from '$/features/auth/hooks/useSendSignInCode';

type Props = {
  redirect: string | undefined;
};

export function EmailCodeSignInForm({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const vm = useSendSignInCode();

  if (vm.isSent) {
    return (
      <EmailCodeVerifyForm email={vm.email} onChangeEmail={vm.changeEmail} redirect={redirect} />
    );
  }

  return (
    <EmailStepForm
      form={vm}
      pendingLabel={t('signInCode.sending')}
      submitLabel={t('signInCode.send')}
    />
  );
}
