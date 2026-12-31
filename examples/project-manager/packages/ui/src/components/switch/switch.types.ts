import type { Switch as BaseSwitch } from '@base-ui/react/switch';
import type { ComponentProps } from 'react';

import type { ChoiceFieldProps } from '../form-field/form-field.types.js';

export type SwitchProps = Omit<
  ComponentProps<typeof BaseSwitch.Root>,
  'className' | 'children' | 'nativeButton' | 'render'
> & {
  className?: string;
};

export type SwitchFieldProps = Omit<SwitchProps, keyof ChoiceFieldProps | 'id'> & ChoiceFieldProps;
