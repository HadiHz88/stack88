import { Separator as BaseSeparator } from '@base-ui/react/separator';

import { cn } from '../../styles/tv.utils.js';
import { separatorVariants } from './separator.styles.js';
import type { SeparatorProps } from './separator.types.js';

export function Separator({ orientation = 'horizontal', className, ...props }: SeparatorProps) {
  return (
    <BaseSeparator
      {...props}
      className={cn(separatorVariants({ orientation }), className)}
      orientation={orientation}
    />
  );
}
