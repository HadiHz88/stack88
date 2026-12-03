import { LoaderCircleIcon } from 'lucide-react';

import { cn } from '../../styles/tv.utils.js';
import { spinnerVariants } from './spinner.styles.js';
import type { SpinnerProps } from './spinner.types.js';

export function Spinner({ size, label, className }: SpinnerProps) {
  if (label === undefined) {
    return (
      <LoaderCircleIcon aria-hidden="true" className={cn(spinnerVariants({ size }), className)} />
    );
  }

  return (
    <output className="gap-2 inline-flex items-center">
      <LoaderCircleIcon aria-hidden="true" className={cn(spinnerVariants({ size }), className)} />
      <span className="sr-only">{label}</span>
    </output>
  );
}
