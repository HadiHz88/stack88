import { tv } from '../../styles/tv.utils.js';

export const dialogVariants = tv({
  slots: {
    backdrop: [
      'fixed inset-0 z-50 bg-neutral-950/40 backdrop-blur-[2px]',
      'transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0',
    ],
    popup: [
      'fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] -translate-1/2 overflow-y-auto',
      'rounded-xl border border-line bg-surface p-6 shadow-overlay outline-none',
      'transition-[opacity,scale] duration-150 ease-enter',
      'data-ending-style:scale-95 data-ending-style:opacity-0',
      'data-starting-style:scale-95 data-starting-style:opacity-0',
    ],
    title: 'font-display text-lg font-semibold tracking-tight text-ink',
    description: 'mt-2 text-sm text-pretty text-muted',
    body: 'mt-5',
    actions: 'mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end',
  },
});
