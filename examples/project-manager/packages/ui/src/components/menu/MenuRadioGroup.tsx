import { Menu as BaseMenu } from '@base-ui/react/menu';

import type { MenuRadioGroupProps } from './menu.types.js';

export function MenuRadioGroup({ onValueChange, className, ...props }: MenuRadioGroupProps) {
  return (
    <BaseMenu.RadioGroup
      {...props}
      className={className}
      onValueChange={(next: unknown) => {
        if (typeof next === 'string') {
          onValueChange(next);
        }
      }}
    />
  );
}
