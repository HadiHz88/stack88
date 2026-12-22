import { CaretRightIcon } from '@phosphor-icons/react';

import { breadcrumbsVariants } from './breadcrumbs.styles.js';
import type { BreadcrumbItemProps } from './breadcrumbs.types.js';

const styles = breadcrumbsVariants();

export function BreadcrumbItem({ current = false, children }: BreadcrumbItemProps) {
  return (
    <li className={styles.item()}>
      <CaretRightIcon aria-hidden="true" className={styles.separator()} />
      {current ? (
        <span aria-current="page" className={styles.current()} dir="auto">
          {children}
        </span>
      ) : (
        children
      )}
    </li>
  );
}
