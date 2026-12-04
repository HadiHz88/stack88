import { tv } from '../../styles/tv.utils.js';

export const radioGroupVariants = tv({
  base: 'grid gap-2',
});

export const radioCardVariants = tv({
  slots: {
    root: [
      'flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-surface p-3.5',
      'transition-[border-color,box-shadow] duration-150 hover:border-line-strong',
      'has-data-checked:border-accent has-data-checked:inset-ring has-data-checked:inset-ring-accent',
      'has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50',
    ],
    radio: [
      'mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full border border-line-strong bg-surface inset-shadow-well',
      'transition-[background-color,border-color] duration-150',
      'data-checked:border-accent data-checked:bg-accent data-checked:inset-shadow-none',
      'outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring',
    ],
    indicator: 'size-1.5 rounded-full bg-accent-ink',
    label: 'block text-sm font-medium text-ink',
    description: 'mt-0.5 block text-sm text-pretty text-muted',
  },
});
