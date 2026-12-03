import type { ComponentProps } from 'react';

import type { VariantProps } from '../../styles/tv.utils.js';
import type { badgeVariants } from './badge.styles.js';

export type BadgeProps = Omit<ComponentProps<'span'>, 'className'> &
  VariantProps<typeof badgeVariants> & {
    className?: string;
  };
