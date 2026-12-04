import { tv } from '../../styles/tv.utils.js';

export const passwordRevealVariants = tv({
  base: [
    'grid size-8 cursor-pointer place-items-center rounded-sm text-muted transition-colors',
    'hover:bg-surface-subtle hover:text-ink aria-pressed:text-ink',
    'outline-2 outline-offset-0 outline-transparent focus-visible:outline-ring',
    'disabled:pointer-events-none disabled:opacity-50',
  ],
});
