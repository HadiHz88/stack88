import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { CheckIcon, MinusIcon } from '@phosphor-icons/react';

import { checkboxVariants } from './checkbox.styles.js';
import type { CheckboxProps } from './checkbox.types.js';

export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <BaseCheckbox.Root {...props} className={checkboxVariants({ className })}>
      <BaseCheckbox.Indicator className="flex">
        <CheckIcon
          aria-hidden="true"
          className="size-3.5 group-data-indeterminate:hidden"
          weight="bold"
        />
        <MinusIcon
          aria-hidden="true"
          className="hidden size-3.5 group-data-indeterminate:block"
          weight="bold"
        />
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}
