import type { ReactNode } from 'react';

import type { InputProps } from '../input/input.types.js';

export type FieldLayoutProps = {
  label: string;
  description?: string;
  error?: string;
  // A native label would click a button control, opening its popup.
  labelsButton?: boolean;
  children: ReactNode;
};

export type FieldTextProps = Pick<FieldLayoutProps, 'label' | 'description' | 'error'>;

export type ChoiceFieldProps = {
  label: ReactNode;
  description?: ReactNode;
  error?: string;
  disabled?: boolean;
  className?: string;
};

export type ChoiceLayoutProps = ChoiceFieldProps & {
  controlSide: 'start' | 'end';
  children: ReactNode;
};

export type FormFieldProps = Omit<InputProps, 'id'> &
  FieldTextProps & {
    action?: ReactNode;
  };
