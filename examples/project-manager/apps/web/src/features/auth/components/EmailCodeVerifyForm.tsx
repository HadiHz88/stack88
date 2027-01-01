import { useTranslation } from 'react-i18next';

import { Button, Text } from '@project-manager/ui';

import { CodeForm } from '$/features/auth/components/CodeForm';
import { useEmailCodeSignIn } from '$/features/auth/hooks/useEmailCodeSignIn';

type Props = {
  email: string;
  name?: string;
  redirect: string | undefined;
  onChangeEmail: () => void;
};

export function EmailCodeVerifyForm({ email, name, redirect, onChangeEmail }: Props) {
  const { t } = useTranslation('auth');
  const { resend, isResending, ...verification } = useEmailCodeSignIn(email, redirect, name);
  const isSignUp = name !== undefined;

  return (
    <div className="flex flex-col gap-4">
      <Text tone="muted" variant="body">
        {t('signInCode.codeSubtitle', { email })}
      </Text>
      <CodeForm
        footer={
          <Button onClick={onChangeEmail} size="sm" variant="ghost">
            {t('signInCode.changeEmail')}
          </Button>
        }
        isResending={isResending}
        onResend={resend}
        pendingLabel={isSignUp ? t('signUp.submitting') : t('signInCode.submitting')}
        submitLabel={isSignUp ? t('signUp.submit') : t('signInCode.submit')}
        verification={verification}
      />
    </div>
  );
}
