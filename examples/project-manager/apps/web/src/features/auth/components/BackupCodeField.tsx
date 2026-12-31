import { useTranslation } from 'react-i18next';

import { FormField } from '@project-manager/ui';

import type { CodeInputBinding } from '$/features/auth/model/auth.types';

type Props = {
  field: CodeInputBinding;
  error?: string;
};

export function BackupCodeField({ field, error }: Props) {
  const { t } = useTranslation('auth');

  return (
    <FormField
      {...field}
      autoComplete="off"
      // Spaced out so each character of the code can be checked against the paper copy.
      // oxlint-disable-next-line arch/no-raw-typography
      className="text-center font-mono text-lg tracking-[0.2em]"
      dir="ltr"
      error={error}
      label={t('fields.backupCode')}
      spellCheck={false}
    />
  );
}
