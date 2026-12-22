import type { ComponentProps } from 'react';

import type { FieldTextProps } from '../form-field/form-field.types.js';

export type TextareaFieldProps = Omit<ComponentProps<'textarea'>, 'id' | 'children'> &
  FieldTextProps;
