import { CircleNotchIcon } from '@phosphor-icons/react';

import { cn } from '../../styles/tv.utils.js';
import { spinnerVariants } from './spinner.styles.js';
import type { SpinnerProps } from './spinner.types.js';

export function Spinner({ size, label, className }: SpinnerProps) {
  if (label === undefined) {
    return (
      <CircleNotchIcon
        aria-hidden="true"
        className={cn(spinnerVariants({ size }), className)}
        weight="bold"
      />
    );
  }

  return (
    <output className="inline-flex items-center gap-2">
      <CircleNotchIcon
        aria-hidden="true"
        className={cn(spinnerVariants({ size }), className)}
        weight="bold"
      />
      <span className="sr-only">{label}</span>
    </output>
  );
}
