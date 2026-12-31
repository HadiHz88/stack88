import { tv } from '../../styles/tv.utils.js';

export const tableVariants = tv({
  slots: {
    root: 'w-full border-collapse text-start type-small',
    head: 'border-b border-line',
    headerCell: 'px-4 py-2.5 text-start type-caption font-medium text-muted first:ps-6 last:pe-6',
    row: 'border-b border-line transition-colors last:border-b-0 hover:bg-surface-subtle/60',
    cell: 'px-4 py-3 align-middle text-ink first:ps-6 last:pe-6',
  },
});

export const tableSortButtonVariants = tv({
  base: [
    '-mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-xs px-1.5 py-0.5 font-medium',
    'transition-colors hover:text-ink',
    'outline-2 outline-offset-0 outline-transparent focus-visible:outline-ring',
  ],
  variants: {
    active: {
      true: 'text-ink',
      false: 'text-muted',
    },
  },
});
