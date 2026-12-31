import { tv } from '../../styles/tv.utils.js';

export const choiceLayoutVariants = tv({
  slots: {
    root: 'flex items-start',
    // As tall as the label's first line, so the control stays centred on it when the text wraps.
    control: 'flex h-5.5 shrink-0 items-center',
    text: 'min-w-0 flex-1',
    label: [
      'block cursor-pointer type-small text-ink',
      'data-disabled:cursor-not-allowed data-disabled:opacity-60',
    ],
    description: 'mt-0.5 type-small text-muted',
    error: 'mt-1 flex items-start gap-1.5 type-label text-danger',
  },
  variants: {
    controlSide: {
      start: { root: 'gap-2.5' },
      end: { root: 'flex-row-reverse gap-4', label: 'font-medium' },
    },
  },
});
