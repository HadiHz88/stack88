import { Input as BaseInput } from '@base-ui/react/input';

import { cn } from '../../styles/tv.utils.js';
import { inputVariants } from './input.styles.js';
import type { InputProps } from './input.types.js';

export function Input({ className, ...props }: InputProps) {
  return <BaseInput {...props} className={cn(inputVariants(), className)} />;
}
