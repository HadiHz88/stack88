import { Menu as BaseMenu } from '@base-ui/react/menu';

import type { MenuTriggerProps } from './menu.types.js';

export function MenuTrigger({ className, ...props }: MenuTriggerProps) {
  return <BaseMenu.Trigger {...props} className={className} />;
}
