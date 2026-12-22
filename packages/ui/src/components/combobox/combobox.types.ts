import type { FieldTextProps } from '../form-field/form-field.types.js';

export type ComboboxOption = {
  value: string;
  label: string;
};

export type ComboboxChipsProps = {
  label: string;
  value: readonly ComboboxOption[];
  removeLabel: (label: string) => string;
  placeholder?: string;
  invalid: boolean;
};

export type ComboboxOptionsProps = {
  isDisabled?: (option: ComboboxOption) => boolean;
  emptyMessage: string;
  loading: boolean;
};

export type ComboboxPopupProps = Omit<ComboboxOptionsProps, 'isDisabled'> & {
  value: readonly ComboboxOption[];
  max?: number;
};

export type ComboboxFieldProps = FieldTextProps &
  Pick<ComboboxChipsProps, 'value' | 'removeLabel' | 'placeholder'> &
  Pick<ComboboxPopupProps, 'max' | 'emptyMessage'> & {
    options: readonly ComboboxOption[];
    onValueChange: (value: ComboboxOption[]) => void;
    onSearchChange?: (search: string) => void;
    loading?: boolean;
    disabled?: boolean;
  };
