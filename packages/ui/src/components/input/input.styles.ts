import { tv } from '../../styles/tv.utils.js';

export const inputVariants = tv({
  base: [
    'w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink',
    'transition-[border-color,outline-color] duration-150',
    'placeholder:text-muted',
    'outline-2 outline-offset-1 outline-transparent focus-visible:border-accent focus-visible:outline-ring/25',
    'aria-invalid:border-danger aria-invalid:focus-visible:outline-danger/25',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ],
});
