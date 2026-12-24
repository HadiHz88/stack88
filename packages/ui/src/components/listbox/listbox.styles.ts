import { tv } from '../../styles/tv.utils.js';

export const listboxVariants = tv({
  slots: {
    popup: [
      'w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) rounded-lg border border-line bg-surface text-ink shadow-overlay outline-none',
      'transition-[opacity,scale] duration-150 ease-enter',
      'data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0',
    ],
    empty: 'flex items-center gap-2 px-3.5 py-3 type-small text-muted',
    list: 'max-h-[min(var(--available-height),18rem)] scroll-py-1 overflow-y-auto overscroll-contain p-1 outline-none data-empty:p-0',
    option: [
      'flex min-h-9 cursor-default items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-sm outline-none select-none',
      'data-highlighted:bg-surface-subtle data-disabled:opacity-50',
    ],
    optionText: 'min-w-0 flex-1 break-words',
    optionIndicator: 'flex text-accent',
  },
});
