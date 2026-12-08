import { useTranslation } from 'react-i18next';

import { EmailStepForm } from '$/features/auth/components/EmailStepForm';
import { MagicLinkSent } from '$/features/auth/components/MagicLinkSent';
import { useMagicLinkSignIn } from '$/features/auth/hooks/useMagicLinkSignIn';

type Props = {
  redirect: string | undefined;
};

export function MagicLinkSignInForm({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const vm = useMagicLinkSignIn(redirect);

  if (vm.isSent) {
    return <MagicLinkSent email={vm.email} onChangeEmail={vm.changeEmail} />;
  }

  return (
    <EmailStepForm
      form={vm}
      pendingLabel={t('signInLink.sending')}
      submitLabel={t('signInLink.send')}
    />
  );
}
