import { useTranslation } from 'react-i18next';

import { OtpField } from '@project-manager/ui';

import { useEmailedCode } from '$/features/users/hooks/useEmailedCode';
import { EMAILED_CODE_LENGTH } from '$/features/users/model/identity.constants';

type Props = {
  autoSubmit?: boolean;
  readOnly?: boolean;
};

export function EmailedCodeField({ autoSubmit = false, readOnly = false }: Props) {
  const { t } = useTranslation('users');
  const { field, error } = useEmailedCode();

  return (
    <OtpField
      autoSubmit={autoSubmit}
      error={error}
      inputRef={field.ref}
      label={t('identity.code')}
      length={EMAILED_CODE_LENGTH}
      name={field.name}
      onBlur={field.onBlur}
      onValueChange={field.onChange}
      readOnly={readOnly}
      slotLabel={(position, total) => t('identity.codeDigit', { position, total })}
      value={field.value}
    />
  );
}
