import { useTranslation } from 'react-i18next';

import { Button, FormField, PasswordField, Text } from '@project-manager/ui';

import { EmailedCodeField } from '$/features/users/components/EmailedCodeField';
import { useIdentityProof } from '$/features/users/hooks/useIdentityProof';
import type { IdentityFormProps } from '$/features/users/model/identity.types';

export function IdentityProofFields({ requirement }: IdentityFormProps) {
  const { t } = useTranslation('users');
  const { t: tCommon } = useTranslation();
  const vm = useIdentityProof();

  return (
    <>
      {requirement.factor === 'password' ? (
        <PasswordField
          {...vm.register('password')}
          autoComplete="current-password"
          error={vm.fieldErrors.password}
          label={t('identity.password')}
          revealLabel={tCommon('showPassword')}
        />
      ) : (
        <div className="flex flex-col items-start gap-3">
          <Text tone="muted" variant="small">
            {t('identity.codeBody', { email: vm.email })}
          </Text>
          <Button loading={vm.isSendingCode} onClick={vm.sendCode} size="sm" variant="outline">
            {vm.hasSentCode ? t('identity.resendCode') : t('identity.sendCode')}
          </Button>
          <EmailedCodeField />
        </div>
      )}
      {requirement.twoFactor ? (
        <FormField
          {...vm.register('twoFactorCode')}
          autoComplete="one-time-code"
          description={t('identity.twoFactorHint')}
          dir="ltr"
          error={vm.fieldErrors.twoFactorCode}
          label={t('identity.twoFactorCode')}
          spellCheck={false}
        />
      ) : null}
    </>
  );
}
