import { breadcrumbsVariants } from './breadcrumbs.styles.js';
import type { BreadcrumbsProps } from './breadcrumbs.types.js';

const styles = breadcrumbsVariants();

export function Breadcrumbs({ label, children, ...props }: BreadcrumbsProps) {
  return (
    <nav {...props} aria-label={label}>
      <ol className={styles.list()}>{children}</ol>
    </nav>
  );
}
