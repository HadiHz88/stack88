import { tv } from '../../styles/tv.utils.js';

export const badgeVariants = tv({
  base: 'inline-flex h-5.5 items-center gap-1 rounded-xs px-2 text-xs font-semibold',
  variants: {
    variant: {
      neutral: 'bg-surface-subtle text-muted inset-ring inset-ring-line',
      accent: 'bg-accent-subtle text-accent inset-ring inset-ring-accent/25',
      success: 'bg-success/12 text-success inset-ring inset-ring-success/25',
      warning: 'bg-warning/12 text-warning inset-ring inset-ring-warning/25',
      danger: 'bg-danger/12 text-danger inset-ring inset-ring-danger/25',
    },
  },
  defaultVariants: {
    variant: 'neutral',
  },
});
