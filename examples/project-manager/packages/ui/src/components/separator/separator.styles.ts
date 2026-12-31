import { tv } from '../../styles/tv.utils.js';

export const separatorVariants = tv({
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
