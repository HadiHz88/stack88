import type { ComponentProps } from 'react';

export type NavBarProps = Omit<ComponentProps<'nav'>, 'aria-label'> & {
  label: string;
};
