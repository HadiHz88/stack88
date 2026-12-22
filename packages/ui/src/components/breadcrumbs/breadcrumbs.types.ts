import type { ComponentProps, ReactNode } from 'react';

export type BreadcrumbsProps = Omit<ComponentProps<'nav'>, 'aria-label'> & {
  label: string;
};

export type BreadcrumbItemProps = {
  current?: boolean;
  children: ReactNode;
};
