import type { ComponentProps } from 'react';

import type { FieldLayoutProps } from '../form-field/form-field.types.js';

export type TextareaFieldProps = Omit<ComponentProps<'textarea'>, 'id' | 'children'> &
  Omit<FieldLayoutProps, 'children'>;
