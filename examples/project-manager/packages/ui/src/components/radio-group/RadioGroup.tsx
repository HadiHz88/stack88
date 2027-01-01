import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';

import { radioGroupVariants } from './radio-group.styles.js';
import type { RadioGroupProps } from './radio-group.types.js';

export function RadioGroup({ className, onValueChange, ...props }: RadioGroupProps) {
  return (
    <BaseRadioGroup
      {...props}
      className={radioGroupVariants({ className })}
      onValueChange={(next) => onValueChange(String(next))}
    />
  );
}
