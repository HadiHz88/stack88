import { Menu as BaseMenu } from '@base-ui/react/menu';

import { menuPopupVariants } from './menu.styles.js';
import type { MenuContentProps } from './menu.types.js';

export function MenuContent({
  align = 'end',
  side = 'bottom',
  sideOffset = 8,
  className,
  ...props
}: MenuContentProps) {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner align={align} className="z-50" side={side} sideOffset={sideOffset}>
        <BaseMenu.Popup {...props} className={menuPopupVariants({ className })} />
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}
