import type { ReactNode } from 'react';

import type { InputProps } from '../input/input.types.js';

export type FieldLayoutProps = {
  label: string;
  description?: string;
  error?: string;
  children: ReactNode;
};

export type FormFieldProps = Omit<InputProps, 'id'> &
  Omit<FieldLayoutProps, 'children'> & {
    action?: ReactNode;
  };
