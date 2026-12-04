import { Menu as BaseMenu } from '@base-ui/react/menu';

import { menuItemVariants } from './menu.styles.js';
import type { MenuItemProps } from './menu.types.js';

export function MenuItem({ tone, className, ...props }: MenuItemProps) {
  return <BaseMenu.Item {...props} className={menuItemVariants({ tone, className })} />;
}
