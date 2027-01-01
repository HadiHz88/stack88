import { Tabs as BaseTabs } from '@base-ui/react/tabs';

import type { TabsProps } from './tabs.types.js';

export function Tabs<Value extends string = string>({ onValueChange, ...props }: TabsProps<Value>) {
  return <BaseTabs.Root {...props} onValueChange={(next: Value) => onValueChange(next)} />;
}
