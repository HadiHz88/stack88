import type { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { ComponentProps } from 'react';

type WithClassName<Props> = Omit<Props, 'className'> & { className?: string };

export type TabsProps<Value extends string = string> = WithClassName<
  Omit<
    ComponentProps<typeof BaseTabs.Root>,
    'value' | 'defaultValue' | 'onValueChange' | 'orientation'
  >
> & {
  value: Value;
  onValueChange: (value: Value) => void;
};

export type TabsListProps = WithClassName<ComponentProps<typeof BaseTabs.List>>;

export type TabProps = WithClassName<ComponentProps<typeof BaseTabs.Tab>> & { value: string };

export type TabsPanelProps = WithClassName<ComponentProps<typeof BaseTabs.Panel>> & {
  value: string;
};
