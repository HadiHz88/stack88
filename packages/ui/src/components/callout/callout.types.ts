import type { ComponentProps, ReactNode } from 'react';

import type { VariantProps } from '../../styles/tv.utils.js';
import type { calloutVariants } from './callout.styles.js';

export type CalloutVariant = NonNullable<VariantProps<typeof calloutVariants>['variant']>;

export type CalloutProps = Omit<ComponentProps<'div'>, 'className'> & {
  variant?: CalloutVariant;
  icon?: ReactNode;
  alert?: boolean;
  className?: string;
};
