import { tv } from '../../styles/tv.utils.js';

export const tableVariants = tv({
  slots: {
    root: 'w-full border-collapse text-start text-sm',
    head: 'border-b border-line',
    headerCell: 'px-4 py-2.5 text-start text-xs font-medium text-muted first:ps-6 last:pe-6',
    row: 'border-b border-line transition-colors last:border-b-0 hover:bg-surface-subtle/60',
    cell: 'px-4 py-3 align-middle text-ink first:ps-6 last:pe-6',
  },
});
