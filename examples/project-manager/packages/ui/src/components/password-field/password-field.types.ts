import type { FormFieldProps } from '../form-field/form-field.types.js';

export type PasswordFieldProps = Omit<FormFieldProps, 'type' | 'action'> & {
  revealLabel: string;
};
