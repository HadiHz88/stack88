import { Menu as BaseMenu } from '@base-ui/react/menu';

import { menuSeparatorVariants } from './menu.styles.js';
import type { MenuSeparatorProps } from './menu.types.js';

export function MenuSeparator({ className, ...props }: MenuSeparatorProps) {
  return <BaseMenu.Separator {...props} className={menuSeparatorVariants({ className })} />;
}
