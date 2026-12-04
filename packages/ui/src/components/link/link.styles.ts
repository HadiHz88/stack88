import { tv } from '../../styles/tv.utils.js';

export const linkVariants = tv({
  base: [
    'inline-flex items-center gap-1 rounded-xs font-medium text-accent underline-offset-4',
    'decoration-accent/40 hover:underline',
    'outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring',
  ],
  variants: {
    size: {
      sm: 'text-xs',
      md: 'text-sm',
      inherit: '',
    },
  },
  defaultVariants: {
    size: 'inherit',
  },
});
