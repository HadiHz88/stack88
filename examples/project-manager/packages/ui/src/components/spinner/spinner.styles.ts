import { tv } from '../../styles/tv.utils.js';

export const spinnerVariants = tv({
  base: 'animate-spin shrink-0',
  variants: {
    size: {
      sm: 'size-4',
      md: 'size-5',
      lg: 'size-6',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});
