import { tv } from '../../styles/tv.utils.js';

export const otpFieldVariants = tv({
  slots: {
    root: 'flex w-full gap-1.5 sm:gap-2',
    slot: [
      'h-12 w-0 flex-1 rounded-md border border-line-strong bg-surface text-center text-lg font-semibold text-ink tabular-nums caret-accent inset-shadow-well',
      'transition-[border-color,box-shadow] duration-150',
      'outline-none focus:border-accent focus:ring-4 focus:ring-ring/20',
      'aria-invalid:border-danger aria-invalid:focus:ring-danger/20',
      'disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:opacity-60',
    ],
  },
});
