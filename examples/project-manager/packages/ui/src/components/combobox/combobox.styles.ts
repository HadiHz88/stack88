import { tv } from '../../styles/tv.utils.js';

export const comboboxVariants = tv({
  slots: {
    group: [
      'flex min-h-10 w-full cursor-text items-center gap-2 rounded-md border border-line-strong bg-surface py-1.5 ps-3 pe-3 inset-shadow-well',
      'transition-[border-color,box-shadow] duration-150',
      'focus-within:border-accent focus-within:ring-4 focus-within:ring-ring/20',
      'data-disabled:cursor-not-allowed data-disabled:bg-surface-subtle data-disabled:opacity-60',
    ],
    chips: 'flex min-w-0 flex-1 flex-wrap items-center gap-1.5',
    chip: [
      'inline-flex h-6.5 max-w-full cursor-default items-center gap-1 rounded-xs bg-surface-subtle ps-2 pe-1 text-xs font-semibold text-ink inset-ring inset-ring-line outline-none',
      'data-highlighted:bg-accent-subtle data-highlighted:text-accent data-highlighted:inset-ring-accent/25',
      'focus:bg-accent-subtle focus:text-accent focus:inset-ring-accent/25',
    ],
    chipRemove:
      'grid size-4.5 shrink-0 cursor-pointer place-items-center rounded-xs text-muted hover:bg-line hover:text-ink',
    input: [
      'h-6.5 min-w-24 flex-1 bg-transparent text-base text-ink outline-none sm:text-sm',
      'placeholder:text-muted/80 disabled:cursor-not-allowed',
    ],
    icon: 'flex shrink-0 text-muted',
  },
  variants: {
    invalid: {
      true: { group: 'border-danger focus-within:border-danger focus-within:ring-danger/20' },
    },
  },
});
