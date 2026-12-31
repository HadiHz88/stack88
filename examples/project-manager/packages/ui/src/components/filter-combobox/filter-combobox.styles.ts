import { tv } from '../../styles/tv.utils.js';

export const filterComboboxVariants = tv({
  slots: {
    popup: 'w-64',
    search: 'flex items-center gap-2 border-b border-line px-3 text-muted',
    input:
      'h-10 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted/80 sm:text-sm',
  },
});
