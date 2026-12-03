import { Separator as BaseSeparator } from '@base-ui/react/separator';
import type { ComponentProps } from 'react';
import { tv } from 'tailwind-variants';

import { cn } from '../utils/cn.utils.js';

const separatorStyles = tv({
  base: 'shrink-0 bg-line',
  variants: {
    orientation: {
      horizontal: 'h-px w-full',
      vertical: 'h-4 w-px',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
  },
});

export type SeparatorProps = Omit<ComponentProps<typeof BaseSeparator>, 'className'> & {
  className?: string;
};

export function Separator({ orientation = 'horizontal', className, ...props }: SeparatorProps) {
  return (
    <BaseSeparator
      {...props}
      className={cn(separatorStyles({ orientation }), className)}
      orientation={orientation}
    />
  );
}
