import { tv } from '../../styles/tv.utils.js';

export const tabsVariants = tv({
  slots: {
    list: [
      'relative isolate flex gap-5 overflow-x-auto border-b border-line [scrollbar-width:none]',
    ],
    tab: [
      'inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-sm text-sm font-medium whitespace-nowrap text-muted select-none',
      'transition-colors duration-150 hover:text-ink aria-selected:text-ink',
      'outline-2 -outline-offset-2 outline-transparent focus-visible:outline-ring',
      '[&>svg]:size-4.5 [&>svg]:shrink-0 aria-selected:[&>svg]:text-accent',
      'data-disabled:pointer-events-none data-disabled:opacity-50',
    ],
    indicator: 'border-b-2 border-accent',
    panel: 'rounded-sm outline-2 outline-offset-4 outline-transparent focus-visible:outline-ring',
  },
});
