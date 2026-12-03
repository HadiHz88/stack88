import { tv } from '../../styles/tv.utils.js';

export const segmentedControlVariants = tv({
  base: 'inline-flex items-center gap-1',
});

export const segmentedControlItemVariants = tv({
  base: [
    'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md font-medium whitespace-nowrap select-none',
    'transition-[background-color,color] duration-150',
    'outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring',
    'disabled:pointer-events-none disabled:opacity-50',
  ],
  variants: {
    pressed: {
      true: 'bg-surface-subtle font-semibold text-ink',
      false: 'text-muted hover:bg-surface-subtle/60 hover:text-ink',
    },
    size: {
      sm: 'px-2.5 py-1 text-xs',
      md: 'px-3 py-1.5 text-sm',
    },
  },
  defaultVariants: {
    pressed: false,
    size: 'sm',
  },
});
