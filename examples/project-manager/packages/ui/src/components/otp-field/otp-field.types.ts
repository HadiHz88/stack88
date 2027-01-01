import type { Ref } from 'react';

import type { FieldTextProps } from '../form-field/form-field.types.js';

export type OtpFieldCharacters = 'numeric' | 'alphanumeric';

export type OtpFieldProps = FieldTextProps & {
  length: number;
  value: string;
  onValueChange: (value: string) => void;
  slotLabel: (position: number, length: number) => string;
  characters?: OtpFieldCharacters;
  autoSubmit?: boolean;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  onBlur?: () => void;
  inputRef?: Ref<HTMLInputElement>;
};
