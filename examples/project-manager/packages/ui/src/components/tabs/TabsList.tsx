import { Tabs as BaseTabs } from '@base-ui/react/tabs';

import { cn } from '../../styles/tv.utils.js';
import { SlidingIndicator } from '../sliding-indicator/SlidingIndicator.js';
import { tabsVariants } from './tabs.styles.js';
import type { TabsListProps } from './tabs.types.js';

const styles = tabsVariants();

export function TabsList({ className, children, ...props }: TabsListProps) {
  return (
    <BaseTabs.List {...props} className={cn(styles.list(), className)}>
      <SlidingIndicator activeSelector='[aria-selected="true"]' className={styles.indicator()} />
      {children}
    </BaseTabs.List>
  );
}
