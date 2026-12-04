import { Menu as BaseMenu } from '@base-ui/react/menu';

import { menuGroupLabelVariants } from './menu.styles.js';
import type { MenuGroupLabelProps } from './menu.types.js';

export function MenuGroupLabel({ className, ...props }: MenuGroupLabelProps) {
  return <BaseMenu.GroupLabel {...props} className={menuGroupLabelVariants({ className })} />;
}
