import { Input as BaseInput } from '@base-ui/react/input';
import type { ComponentProps } from 'react';

import { cn } from '../utils/cn.utils.js';

export type InputProps = Omit<ComponentProps<typeof BaseInput>, 'className'> & {
  className?: string;
};

export function Input({ className, ...props }: InputProps) {
  return (
    <BaseInput
      {...props}
      className={cn(
        'rounded-md px-3 py-2 text-sm w-full border border-line bg-surface text-ink',
        'transition-[border-color,outline-color] duration-150',
        'placeholder:text-muted',
        'outline-2 outline-offset-1 outline-transparent focus-visible:border-accent focus-visible:outline-ring/25',
        'aria-invalid:border-danger aria-invalid:focus-visible:outline-danger/25',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    />
  );
}
