import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, Callout } from '@project-manager/ui';

import { OneTimeCodeField } from '$/features/auth/components/OneTimeCodeField';
import type { useCodeVerification } from '$/features/auth/hooks/useCodeVerification';

type Props = {
  verification: ReturnType<typeof useCodeVerification>;
  submitLabel: string;
  pendingLabel: string;
  onResend?: () => void;
  isResending?: boolean;
  footer?: ReactNode;
};

export function CodeForm({
  verification,
  submitLabel,
  pendingLabel,
  onResend,
  isResending = false,
  footer,
}: Props) {
  const { t } = useTranslation('auth');
  const { codeField, onSubmit, fieldErrors, isPending, errorMessage } = verification;

  return (
    <form className="flex flex-col gap-4" noValidate onSubmit={(event) => void onSubmit(event)}>
      <OneTimeCodeField
        autoSubmit
        error={fieldErrors.code}
        field={codeField}
        isPending={isPending}
      />

      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}

      <Button loading={isPending} type="submit">
        {isPending ? pendingLabel : submitLabel}
      </Button>

      {onResend === undefined && footer === undefined ? null : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {onResend === undefined ? null : (
            <Button loading={isResending} onClick={onResend} size="sm" variant="ghost">
              {t('code.resend')}
            </Button>
          )}
          {footer}
        </div>
      )}
    </form>
  );
}
