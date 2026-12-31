import { tv } from '../../styles/tv.utils.js';

export const buttonVariants = tv({
  base: [
    'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-semibold whitespace-nowrap select-none',
    'transition-[background-color,border-color,color,box-shadow,translate] duration-150 ease-press',
    'outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring',
    'disabled:pointer-events-none disabled:opacity-50',
  ],
  variants: {
    variant: {
      primary: [
        'bg-accent text-accent-ink shadow-ledge shadow-accent-strong',
        'hover:bg-accent/92 active:translate-y-0.5 active:shadow-none',
      ],
      secondary: [
        'bg-accent-subtle text-ink shadow-ledge shadow-accent/30',
        'hover:bg-accent/18 active:translate-y-0.5 active:shadow-none',
      ],
      outline: [
        'border border-line-strong bg-surface text-ink shadow-ledge',
        'hover:bg-surface-subtle active:translate-y-0.5 active:shadow-none',
      ],
      ghost: 'text-muted hover:bg-surface-subtle hover:text-ink active:bg-line',
      danger: [
        'bg-danger text-danger-ink shadow-ledge shadow-danger-strong',
        'hover:bg-danger/92 active:translate-y-0.5 active:shadow-none',
      ],
    },
    size: {
      sm: 'h-8 rounded-sm px-3 text-xs',
      md: 'h-10 rounded-md px-4 text-sm',
      lg: 'h-12 rounded-lg px-6 text-base',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
  },
});
