import { Tabs as BaseTabs } from '@base-ui/react/tabs';

import { cn } from '../../styles/tv.utils.js';
import { tabsVariants } from './tabs.styles.js';
import type { TabProps } from './tabs.types.js';

const styles = tabsVariants();

export function Tab({ className, ...props }: TabProps) {
  return <BaseTabs.Tab {...props} className={cn(styles.tab(), className)} />;
}
