import { Link, type LinkProps } from '@tanstack/react-router';
import type { ReactNode } from 'react';

import { navBarItemVariants } from '@project-manager/ui';

type Props = {
  to: LinkProps['to'];
  icon: ReactNode;
  label: string;
  exact?: boolean;
  badge?: ReactNode;
};

export function HeaderNavLink({ to, icon, label, exact = false, badge }: Props) {
  return (
    <Link activeOptions={{ exact }} className={navBarItemVariants()} to={to}>
      {icon}
      <span className="max-sm:sr-only">{label}</span>
      {badge}
    </Link>
  );
}
