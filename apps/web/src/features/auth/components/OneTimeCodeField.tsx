import { FormField, type FormFieldProps } from '@stack88/ui';

import { AUTH_CODE_LENGTH } from '$/features/auth/model/auth.constants';

type Props = Omit<FormFieldProps, 'type' | 'inputMode' | 'autoComplete'> & {
  numeric?: boolean;
};

export function OneTimeCodeField({ numeric = true, ...props }: Props) {
  return (
    <FormField
      {...props}
      autoComplete="one-time-code"
      className="text-center font-mono text-lg tracking-[0.4em]"
      dir="ltr"
      inputMode={numeric ? 'numeric' : 'text'}
      maxLength={numeric ? AUTH_CODE_LENGTH : undefined}
      spellCheck={false}
    />
  );
}
