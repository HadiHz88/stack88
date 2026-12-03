import type { InputProps } from '../input/input.types.js';

export type FormFieldProps = Omit<InputProps, 'id'> & {
  label: string;
  description?: string;
  error?: string;
};
