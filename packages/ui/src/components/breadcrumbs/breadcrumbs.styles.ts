import { tv } from '../../styles/tv.utils.js';

export const breadcrumbsVariants = tv({
  slots: {
    // Equal shares capped at the text's own width: short crumbs stay whole, long ones are cut.
    list: 'grid grid-flow-col auto-cols-[minmax(0,max-content)] items-center justify-start type-small text-muted',
    item: 'group/crumb flex min-w-0 items-center',
    separator: 'mx-1.5 size-3.5 shrink-0 group-first/crumb:hidden rtl:-scale-x-100',
    current: 'truncate font-medium text-ink',
  },
});

export const breadcrumbLinkVariants = tv({
  base: [
    'block truncate rounded-xs transition-colors hover:text-ink hover:underline hover:underline-offset-4',
    'outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring',
  ],
});
