import { tv } from '../../styles/tv.utils.js';

export const navBarVariants = tv({
  slots: {
    root: 'relative isolate flex min-w-0 items-center gap-1',
    indicator: 'rounded-md bg-surface shadow-ledge-sm inset-ring inset-ring-line',
  },
});

export const navBarItemVariants = tv({
  base: [
    'inline-flex h-9 items-center gap-2 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-muted sm:px-3',
    'transition-[background-color,color] duration-150 ease-press',
    'outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring',
    '[&>svg]:size-4.5 [&>svg]:shrink-0',
    'hover:text-ink not-aria-[current=page]:hover:bg-surface-subtle',
    'aria-[current=page]:text-ink aria-[current=page]:[&>svg]:text-accent',
  ],
});
