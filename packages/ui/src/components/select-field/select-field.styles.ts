import { tv } from '../../styles/tv.utils.js';

export const selectTriggerVariants = tv({
  base: [
    'flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-line-strong bg-surface px-3 text-start text-base text-ink inset-shadow-well select-none sm:text-sm',
    'transition-[border-color,box-shadow] duration-150',
    'outline-none focus-visible:border-accent focus-visible:ring-4 focus-visible:ring-ring/20',
    'data-popup-open:border-accent data-popup-open:ring-4 data-popup-open:ring-ring/20',
    'aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20',
    'data-readonly:cursor-default',
    'data-disabled:cursor-not-allowed data-disabled:bg-surface-subtle data-disabled:opacity-60',
  ],
});
