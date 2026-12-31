import { tv } from '../../styles/tv.utils.js';

export const slidingIndicatorVariants = tv({
  // Placed from the physical corner because offsetLeft is physical too, in Arabic as well.
  base: [
    'pointer-events-none absolute top-0 left-0 -z-1',
    'data-sliding:transition-[translate,width,height] data-sliding:duration-250 data-sliding:ease-press',
  ],
});
