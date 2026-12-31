import type { ComponentProps, ReactNode } from 'react';

export type TableSortDirection = 'asc' | 'desc' | false;

export type TableSortButtonProps = Omit<ComponentProps<'button'>, 'className' | 'children'> & {
  direction: TableSortDirection;
  children: ReactNode;
  className?: string;
};
