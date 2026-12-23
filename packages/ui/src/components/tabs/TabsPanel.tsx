import { Tabs as BaseTabs } from '@base-ui/react/tabs';

import { cn } from '../../styles/tv.utils.js';
import { tabsVariants } from './tabs.styles.js';
import type { TabsPanelProps } from './tabs.types.js';

const styles = tabsVariants();

export function TabsPanel({ className, ...props }: TabsPanelProps) {
  return <BaseTabs.Panel {...props} className={cn(styles.panel(), className)} />;
}
