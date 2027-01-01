import type { Menu as BaseMenu } from '@base-ui/react/menu';
import type { ComponentProps, ReactNode } from 'react';

import type { VariantProps } from '../../styles/tv.utils.js';
import type { menuItemVariants } from './menu.styles.js';

type WithClassName<Props> = Omit<Props, 'className'> & { className?: string };

export type MenuProps = ComponentProps<typeof BaseMenu.Root>;

export type MenuTriggerProps = WithClassName<ComponentProps<typeof BaseMenu.Trigger>>;

export type MenuContentProps = WithClassName<ComponentProps<typeof BaseMenu.Popup>> &
  Pick<ComponentProps<typeof BaseMenu.Positioner>, 'align' | 'side' | 'sideOffset'>;

export type MenuItemProps = WithClassName<ComponentProps<typeof BaseMenu.Item>> &
  VariantProps<typeof menuItemVariants>;

export type MenuLinkItemProps = WithClassName<ComponentProps<typeof BaseMenu.LinkItem>> &
  VariantProps<typeof menuItemVariants>;

export type MenuGroupProps = WithClassName<ComponentProps<typeof BaseMenu.Group>>;

export type MenuGroupLabelProps = WithClassName<ComponentProps<typeof BaseMenu.GroupLabel>>;

export type MenuSeparatorProps = WithClassName<ComponentProps<typeof BaseMenu.Separator>>;

export type MenuRadioGroupProps = Omit<
  WithClassName<ComponentProps<typeof BaseMenu.RadioGroup>>,
  'value' | 'defaultValue' | 'onValueChange'
> & {
  value: string;
  onValueChange: (value: string) => void;
};

export type MenuRadioItemProps = Omit<
  WithClassName<ComponentProps<typeof BaseMenu.RadioItem>>,
  'value' | 'children'
> & {
  value: string;
  icon?: ReactNode;
  children: ReactNode;
};

export type MenuCheckboxItemProps = Omit<
  WithClassName<ComponentProps<typeof BaseMenu.CheckboxItem>>,
  'checked' | 'defaultChecked' | 'onCheckedChange' | 'children'
> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: ReactNode;
};
