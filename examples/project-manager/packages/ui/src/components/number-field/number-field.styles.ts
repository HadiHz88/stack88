import { tv } from '../../styles/tv.utils.js';

export const numberFieldVariants = tv({
  slots: {
    group: [
      'flex h-10 w-full overflow-hidden rounded-md border border-line-strong bg-surface inset-shadow-well',
      'transition-[border-color,box-shadow] duration-150',
      'focus-within:border-accent focus-within:ring-4 focus-within:ring-ring/20',
      'data-disabled:cursor-not-allowed data-disabled:bg-surface-subtle data-disabled:opacity-60',
    ],
    input: [
      'w-0 flex-1 bg-transparent px-2 text-center text-base text-ink tabular-nums outline-none sm:text-sm',
      'placeholder:text-muted/80 disabled:cursor-not-allowed',
    ],
    step: [
      'grid w-10 shrink-0 cursor-pointer place-items-center text-muted select-none',
      'transition-colors hover:bg-surface-subtle hover:text-ink active:bg-line',
      'data-disabled:pointer-events-none data-disabled:opacity-40',
    ],
    decrement: 'border-e border-line',
    increment: 'border-s border-line',
  },
  variants: {
    invalid: {
      true: { group: 'border-danger focus-within:border-danger focus-within:ring-danger/20' },
    },
  },
});
