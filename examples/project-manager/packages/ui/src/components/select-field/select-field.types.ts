import type { Ref } from 'react';

import type { FieldTextProps } from '../form-field/form-field.types.js';

export type SelectOption<Value extends string = string> = {
  value: Value;
  label: string;
  disabled?: boolean;
};

export type SelectFieldProps<Value extends string = string> = FieldTextProps & {
  value: Value | null;
  options: readonly SelectOption<Value>[];
  onValueChange: (value: Value) => void;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  onBlur?: () => void;
  triggerRef?: Ref<HTMLButtonElement>;
};

export type SelectPopupProps = {
  options: readonly SelectOption[];
};
