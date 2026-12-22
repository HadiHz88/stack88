import { useLayoutEffect, useRef } from 'react';

import { cn } from '../../styles/tv.utils.js';
import { slidingIndicatorVariants } from './sliding-indicator.styles.js';
import type { SlidingIndicatorProps } from './sliding-indicator.types.js';
import { followActiveItem } from './sliding-indicator.utils.js';

export function SlidingIndicator({ activeSelector, className }: SlidingIndicatorProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const indicator = ref.current;
    const list = indicator?.parentElement;

    return indicator && list ? followActiveItem(list, indicator, activeSelector) : undefined;
  }, [activeSelector]);

  return (
    <span
      aria-hidden="true"
      className={cn(slidingIndicatorVariants(), className)}
      hidden
      ref={ref}
    />
  );
}
