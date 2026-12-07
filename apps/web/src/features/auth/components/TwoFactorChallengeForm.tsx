import { useTranslation } from 'react-i18next';

import { Button, Callout, Checkbox, Text } from '@stack88/ui';

import { OneTimeCodeField } from '$/features/auth/components/OneTimeCodeField';
import { useTwoFactorChallenge } from '$/features/auth/hooks/useTwoFactorChallenge';
import type { TwoFactorMethod } from '$/features/auth/model/auth.types';

type Props = {
  redirect: string | undefined;
};

const METHOD_SUBTITLES = {
  totp: 'twoFactor.totpSubtitle',
  otp: 'twoFactor.otpSubtitle',
  backup: 'twoFactor.backupSubtitle',
} as const satisfies Record<TwoFactorMethod, string>;

const METHOD_SWITCHES = {
  totp: 'twoFactor.useTotp',
  otp: 'twoFactor.useOtp',
  backup: 'twoFactor.useBackup',
} as const satisfies Record<TwoFactorMethod, string>;

const METHODS = ['totp', 'otp', 'backup'] as const satisfies readonly TwoFactorMethod[];

export function TwoFactorChallengeForm({ redirect }: Props) {
  const { t } = useTranslation('auth');
  const vm = useTwoFactorChallenge(redirect);

  return (
    <div className="flex flex-col gap-5">
      <Text tone="muted" variant="body">
        {t(METHOD_SUBTITLES[vm.method])}
      </Text>

      <form
        className="flex flex-col gap-4"
        noValidate
        onSubmit={(event) => void vm.onSubmit(event)}
      >
        <OneTimeCodeField
          {...vm.register('code')}
          error={vm.fieldErrors.code}
          key={vm.method}
          label={vm.method === 'backup' ? t('fields.backupCode') : t('fields.code')}
          numeric={vm.method !== 'backup'}
        />

        <label className="flex items-center gap-2.5 text-sm text-ink">
          <Checkbox checked={vm.trustDevice} onCheckedChange={vm.setTrustDevice} />
          {t('twoFactor.trustDevice')}
        </label>

        {vm.errorMessage === null ? null : <Callout variant="danger">{vm.errorMessage}</Callout>}

        <Button loading={vm.isPending} type="submit">
          {vm.isPending ? t('twoFactor.submitting') : t('twoFactor.submit')}
        </Button>
      </form>

      <div className="flex flex-col items-start gap-1 border-t border-line pt-4">
        {vm.method === 'otp' ? (
          <Button loading={vm.isResending} onClick={vm.resend} size="sm" variant="ghost">
            {t('code.resend')}
          </Button>
        ) : null}
        {METHODS.filter((method) => method !== vm.method).map((method) => (
          <Button key={method} onClick={() => vm.chooseMethod(method)} size="sm" variant="ghost">
            {t(METHOD_SWITCHES[method])}
          </Button>
        ))}
      </div>
    </div>
  );
}
