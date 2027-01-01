import { tv } from '../../styles/tv.utils.js';

export const inputVariants = tv({
  base: [
    'h-10 w-full rounded-md border border-line-strong bg-surface px-3 text-base text-ink inset-shadow-well sm:text-sm',
    'transition-[border-color,box-shadow] duration-150',
    'placeholder:text-muted/80',
    // Each value lays out in its own direction, so an email typed into an Arabic form keeps its dots.
    '[unicode-bidi:plaintext]',
    'outline-none focus-visible:border-accent focus-visible:ring-4 focus-visible:ring-ring/20',
    'aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20',
    'disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-60',
  ],
});
