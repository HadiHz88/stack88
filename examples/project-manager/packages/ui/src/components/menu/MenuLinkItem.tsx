import { Menu as BaseMenu } from '@base-ui/react/menu';

import { menuItemVariants } from './menu.styles.js';
import type { MenuLinkItemProps } from './menu.types.js';

export function MenuLinkItem({ tone, className, ...props }: MenuLinkItemProps) {
  return <BaseMenu.LinkItem {...props} className={menuItemVariants({ tone, className })} />;
}
