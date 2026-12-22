import { tv } from '../../styles/tv.utils.js';

export const checkboxVariants = tv({
  base: [
    'group grid size-4.5 shrink-0 cursor-pointer place-items-center rounded-xs border border-line-strong bg-surface text-accent-ink inset-shadow-well',
    'transition-[background-color,border-color] duration-150',
    'data-checked:border-accent data-checked:bg-accent data-checked:inset-shadow-none',
    'data-indeterminate:border-accent data-indeterminate:bg-accent data-indeterminate:inset-shadow-none',
    'data-invalid:border-danger',
    'outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring',
    'data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default',
  ],
});
