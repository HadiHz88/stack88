import { cn } from '../../styles/tv.utils.js';
import { SlidingIndicator } from '../sliding-indicator/SlidingIndicator.js';
import { navBarVariants } from './nav-bar.styles.js';
import type { NavBarProps } from './nav-bar.types.js';

const styles = navBarVariants();

export function NavBar({ label, className, children, ...props }: NavBarProps) {
  return (
    <nav {...props} aria-label={label} className={cn(styles.root(), className)}>
      <SlidingIndicator activeSelector='[aria-current="page"]' className={styles.indicator()} />
      {children}
    </nav>
  );
}
