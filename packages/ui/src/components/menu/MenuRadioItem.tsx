import { Menu as BaseMenu } from '@base-ui/react/menu';
import { CheckIcon } from '@phosphor-icons/react';

import { menuItemVariants } from './menu.styles.js';
import type { MenuRadioItemProps } from './menu.types.js';

export function MenuRadioItem({ icon, className, children, ...props }: MenuRadioItemProps) {
  return (
    <BaseMenu.RadioItem {...props} className={menuItemVariants({ className })}>
      {icon}
      <span className="flex-1">{children}</span>
      <BaseMenu.RadioItemIndicator className="flex text-accent">
        <CheckIcon aria-hidden="true" className="size-4" weight="bold" />
      </BaseMenu.RadioItemIndicator>
    </BaseMenu.RadioItem>
  );
}
