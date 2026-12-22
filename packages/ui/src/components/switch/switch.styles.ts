import { tv } from '../../styles/tv.utils.js';

export const switchVariants = tv({
  slots: {
    // Forced colours drop backgrounds and paint borders, so the transparent ones keep both parts visible.
    root: [
      'inline-flex h-5.5 w-9.5 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-line-strong px-0.5 inset-shadow-well',
      'transition-[background-color] duration-150 ease-press',
      'data-checked:bg-accent data-checked:inset-shadow-none',
      'data-invalid:border-danger',
      'outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring',
      'data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default',
    ],
    thumb: [
      'size-4 rounded-full border border-transparent bg-surface shadow-sm',
      'transition-[translate] duration-150 ease-press',
      'data-checked:translate-x-4 rtl:data-checked:-translate-x-4',
    ],
  },
});
