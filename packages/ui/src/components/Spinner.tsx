import { LoaderCircleIcon } from 'lucide-react';
import { tv, type VariantProps } from 'tailwind-variants';

import { cn } from '../utils/cn.utils.js';

const spinnerStyles = tv({
  base: 'animate-spin shrink-0',
  variants: {
    size: {
      sm: 'size-4',
      md: 'size-5',
      lg: 'size-6',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export type SpinnerProps = VariantProps<typeof spinnerStyles> & {
  label?: string;
  className?: string;
};

export function Spinner({ size, label, className }: SpinnerProps) {
  if (label === undefined) {
    return (
      <LoaderCircleIcon aria-hidden="true" className={cn(spinnerStyles({ size }), className)} />
    );
  }

  return (
    <output className="gap-2 inline-flex items-center">
      <LoaderCircleIcon aria-hidden="true" className={cn(spinnerStyles({ size }), className)} />
      <span className="sr-only">{label}</span>
    </output>
  );
}
