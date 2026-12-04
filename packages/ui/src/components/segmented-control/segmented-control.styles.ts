import { tv } from '../../styles/tv.utils.js';

export const segmentedControlVariants = tv({
  base: 'inline-flex items-center gap-0.5 rounded-md border border-line bg-surface-subtle p-0.5',
});

export const segmentedControlItemVariants = tv({
  base: [
    'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-sm font-medium whitespace-nowrap select-none',
    'transition-[background-color,color,box-shadow] duration-150 ease-press',
    'outline-2 outline-offset-1 outline-transparent focus-visible:outline-ring',
    'disabled:pointer-events-none disabled:opacity-50',
  ],
  variants: {
    pressed: {
      true: 'bg-surface font-semibold text-ink shadow-ledge-sm inset-ring inset-ring-line',
      false: 'text-muted hover:text-ink',
    },
    size: {
      sm: 'h-7 px-2.5 text-xs',
      md: 'h-8 px-3 text-sm',
    },
  },
  defaultVariants: {
    pressed: false,
    size: 'sm',
  },
});
