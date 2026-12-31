import { tv } from '../../styles/tv.utils.js';

export const avatarVariants = tv({
  slots: {
    root: 'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink align-middle font-semibold text-canvas select-none',
    image: 'size-full object-cover',
  },
  variants: {
    size: {
      sm: { root: 'size-7 text-[0.6875rem]' },
      md: { root: 'size-8 text-xs' },
      lg: { root: 'size-11 text-sm' },
      xl: { root: 'size-16 text-lg' },
    },
  },
  defaultVariants: {
    size: 'md',
  },
});
