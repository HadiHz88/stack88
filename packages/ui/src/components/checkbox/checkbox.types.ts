import type { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import type { ComponentProps } from 'react';

import type { ChoiceFieldProps } from '../form-field/form-field.types.js';

export type CheckboxProps = Omit<ComponentProps<typeof BaseCheckbox.Root>, 'className'> & {
  className?: string;
};

export type CheckboxFieldProps = Omit<CheckboxProps, keyof ChoiceFieldProps | 'children' | 'id'> &
  ChoiceFieldProps;
