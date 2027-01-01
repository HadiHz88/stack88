import { Menu as BaseMenu } from '@base-ui/react/menu';

import type { MenuGroupProps } from './menu.types.js';

export function MenuGroup({ className, ...props }: MenuGroupProps) {
  return <BaseMenu.Group {...props} className={className} />;
}
