import { tv } from '../../styles/tv.utils.js';

export const calloutVariants = tv({
  base: 'flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-sm text-pretty',
  variants: {
    variant: {
      neutral: 'border-line bg-surface-subtle text-muted',
      info: 'border-info/30 bg-info/10 text-info',
      success: 'border-success/30 bg-success/10 text-success',
      warning: 'border-warning/30 bg-warning/10 text-warning',
      danger: 'border-danger/30 bg-danger/10 text-danger',
    },
  },
  defaultVariants: {
    variant: 'neutral',
  },
});
