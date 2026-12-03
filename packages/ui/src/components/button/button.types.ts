import type { Button as BaseButton } from '@base-ui/react/button';
import type { ComponentProps } from 'react';

import type { VariantProps } from '../../styles/tv.utils.js';
import type { buttonVariants } from './button.styles.js';

export type ButtonProps = Omit<ComponentProps<typeof BaseButton>, 'className'> &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean;
    className?: string;
  };
