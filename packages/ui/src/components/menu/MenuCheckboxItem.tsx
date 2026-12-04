import { Menu as BaseMenu } from '@base-ui/react/menu';
import { CheckIcon } from '@phosphor-icons/react';

import { menuItemVariants } from './menu.styles.js';
import type { MenuCheckboxItemProps } from './menu.types.js';

export function MenuCheckboxItem({
  onCheckedChange,
  className,
  children,
  ...props
}: MenuCheckboxItemProps) {
  return (
    <BaseMenu.CheckboxItem
      {...props}
      className={menuItemVariants({ className })}
      onCheckedChange={(checked: boolean) => onCheckedChange(checked)}
    >
      <span className="flex-1">{children}</span>
      <BaseMenu.CheckboxItemIndicator className="flex text-accent">
        <CheckIcon aria-hidden="true" className="size-4" weight="bold" />
      </BaseMenu.CheckboxItemIndicator>
    </BaseMenu.CheckboxItem>
  );
}
