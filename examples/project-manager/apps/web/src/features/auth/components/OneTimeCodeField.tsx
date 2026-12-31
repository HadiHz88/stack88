import { useTranslation } from 'react-i18next';

import { OtpField } from '@project-manager/ui';

import { AUTH_CODE_LENGTH } from '$/features/auth/model/auth.constants';
import type { CodeInputBinding } from '$/features/auth/model/auth.types';

type Props = {
  field: CodeInputBinding;
  error?: string;
  autoSubmit?: boolean;
  isPending: boolean;
};

export function OneTimeCodeField({ field, error, autoSubmit = false, isPending }: Props) {
  const { t } = useTranslation('auth');

  return (
    <OtpField
      autoSubmit={autoSubmit}
      error={error}
      inputRef={field.ref}
      label={t('fields.code')}
      length={AUTH_CODE_LENGTH}
      name={field.name}
      onBlur={field.onBlur}
      onValueChange={field.onChange}
      readOnly={isPending}
      slotLabel={(position, total) => t('fields.codeDigit', { position, total })}
      value={field.value}
    />
  );
}
