import { tv } from '../../styles/tv.utils.js';

export const cardVariants = tv({
  base: 'rounded-xl border border-line bg-surface shadow-raised',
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
