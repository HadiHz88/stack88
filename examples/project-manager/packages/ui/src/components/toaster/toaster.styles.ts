import { tv } from '../../styles/tv.utils.js';

// Sonner's own stylesheet sits outside the cascade layers, so only `!` gets past it.
export const toasterVariants = tv({
  slots: {
    description: 'text-muted!',
    actionButton: [
      'h-7! rounded-sm! bg-accent! px-2.5! font-semibold! text-accent-ink!',
      'hover:bg-accent/92! focus-visible:shadow-none! focus-visible:ring-4 focus-visible:ring-ring/40',
    ],
    cancelButton: [
      'h-7! rounded-sm! bg-surface-subtle! px-2.5! font-semibold! text-ink!',
      'hover:bg-line! focus-visible:shadow-none! focus-visible:ring-4 focus-visible:ring-ring/40',
    ],
    closeButton: [
      'static! order-last size-6! shrink-0 transform-none! rounded-sm! border-0! bg-transparent! text-muted!',
      'hover:bg-surface-subtle! hover:text-ink! focus-visible:shadow-none! focus-visible:ring-2 focus-visible:ring-ring',
    ],
    success: '[&_[data-icon]]:text-success',
    info: '[&_[data-icon]]:text-info',
    warning: '[&_[data-icon]]:text-warning',
    error: '[&_[data-icon]]:text-danger',
  },
});
