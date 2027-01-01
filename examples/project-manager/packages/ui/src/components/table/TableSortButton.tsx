import { ArrowDownIcon, ArrowUpIcon, CaretUpDownIcon } from '@phosphor-icons/react';

import { tableSortButtonVariants } from './table.styles.js';
import type { TableSortButtonProps } from './table.types.js';

export function TableSortButton({
  direction,
  className,
  children,
  ...props
}: TableSortButtonProps) {
  return (
    <button
      {...props}
      className={tableSortButtonVariants({ active: direction !== false, className })}
      type="button"
    >
      {children}
      {direction === 'asc' ? (
        <ArrowUpIcon aria-hidden="true" className="size-3.5 text-accent" weight="bold" />
      ) : null}
      {direction === 'desc' ? (
        <ArrowDownIcon aria-hidden="true" className="size-3.5 text-accent" weight="bold" />
      ) : null}
      {direction === false ? (
        <CaretUpDownIcon aria-hidden="true" className="size-3.5 opacity-60" weight="bold" />
      ) : null}
    </button>
  );
}
