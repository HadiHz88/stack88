import { tv } from '../../styles/tv.utils.js';

export const menuPopupVariants = tv({
  base: [
    'min-w-56 origin-(--transform-origin) rounded-lg border border-line bg-surface p-1 text-ink shadow-overlay outline-none',
    'transition-[opacity,scale] duration-150 ease-enter',
    'data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0',
  ],
});

export const menuItemVariants = tv({
  base: [
    'flex h-9 cursor-default items-center gap-2.5 rounded-sm px-2.5 text-sm outline-none select-none',
    'data-disabled:pointer-events-none data-disabled:opacity-50',
    '[&>svg]:size-4.5 [&>svg]:shrink-0',
  ],
  variants: {
    tone: {
      default: 'text-ink data-highlighted:bg-surface-subtle [&>svg]:text-muted',
      danger: 'text-danger data-highlighted:bg-danger/10',
    },
  },
  defaultVariants: {
    tone: 'default',
  },
});

export const menuGroupLabelVariants = tv({
  base: 'px-2.5 pt-2 pb-1 type-caption font-medium text-muted',
});

export const menuSeparatorVariants = tv({
  base: '-mx-1 my-1 h-px bg-line',
});
