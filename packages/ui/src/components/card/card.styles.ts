import { tv } from '../../styles/tv.utils.js';

export const cardVariants = tv({
  base: 'rounded-lg border border-line bg-surface',
  variants: {
    padding: {
      none: '',
      sm: 'p-4',
      md: 'p-6',
    },
  },
  defaultVariants: {
    padding: 'md',
  },
});
