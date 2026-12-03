import { tv } from '../../styles/tv.utils.js';

export const buttonVariants = tv({
  base: [
    'inline-flex items-center justify-center gap-2 rounded-md font-medium',
    'transition-[background-color,border-color,color,transform,opacity] duration-150',
    'outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring',
    'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
  ],
  variants: {
    variant: {
      primary: 'bg-accent text-accent-ink hover:bg-accent/90',
      secondary: 'bg-surface-subtle text-ink hover:bg-line/70',
      outline: 'border border-line bg-surface text-ink hover:bg-surface-subtle',
      ghost: 'text-muted hover:bg-surface-subtle hover:text-ink',
      danger: 'bg-danger text-danger-ink hover:bg-danger/90',
    },
    size: {
      sm: 'px-2.5 py-1 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-5 py-2.5 text-base',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
  },
});
