import type { Toggle } from '@base-ui/react/toggle';
import type { ToggleGroup } from '@base-ui/react/toggle-group';
import type { ComponentProps, ReactNode } from 'react';

import type { VariantProps } from '../../styles/tv.utils.js';
import type { segmentedControlItemVariants } from './segmented-control.styles.js';

export type SegmentedControlProps<Value extends string = string> = Omit<
  ComponentProps<typeof ToggleGroup>,
  'value' | 'defaultValue' | 'onValueChange' | 'multiple' | 'className'
> & {
  value: Value | null;
  onValueChange: (value: Value) => void;
  className?: string;
};

export type SegmentedControlItemProps<Value extends string = string> = Omit<
  ComponentProps<typeof Toggle>,
  'className' | 'children' | 'render' | 'value'
> &
  Omit<VariantProps<typeof segmentedControlItemVariants>, 'pressed'> & {
    value: Value;
    className?: string;
    children: ReactNode;
  };
