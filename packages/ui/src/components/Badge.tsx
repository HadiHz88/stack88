import type { ComponentProps } from 'react';
import { tv, type VariantProps } from 'tailwind-variants';

import { cn } from '../utils/cn.utils.js';

const badgeStyles = tv({
  base: 'inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium',
  variants: {
    variant: {
      neutral: 'border-line bg-surface-subtle text-muted',
      accent: 'border-accent/30 bg-accent/10 text-accent',
      success: 'border-success/30 bg-success/10 text-success',
      warning: 'border-warning/30 bg-warning/10 text-warning',
      danger: 'border-danger/30 bg-danger/10 text-danger',
    },
  },
  defaultVariants: {
    variant: 'neutral',
  },
});

export type BadgeProps = Omit<ComponentProps<'span'>, 'className'> &
  VariantProps<typeof badgeStyles> & {
    className?: string;
  };

export function Badge({ variant, className, ...props }: BadgeProps) {
  return <span {...props} className={cn(badgeStyles({ variant }), className)} />;
}
