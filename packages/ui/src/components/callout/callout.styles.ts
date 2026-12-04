import { tv } from '../../styles/tv.utils.js';

export const calloutVariants = tv({
  base: 'flex items-start gap-3 rounded-lg border bg-surface px-4 py-3 text-sm text-pretty text-ink',
  variants: {
    variant: {
      neutral: 'border-line bg-surface-subtle text-muted',
      info: 'border-info/40 [&>svg]:text-info',
      success: 'border-success/40 [&>svg]:text-success',
      warning: 'border-warning/45 [&>svg]:text-warning',
      danger: 'border-danger/40 [&>svg]:text-danger',
    },
  },
  defaultVariants: {
    variant: 'neutral',
  },
});
