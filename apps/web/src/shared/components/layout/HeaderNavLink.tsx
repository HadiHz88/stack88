import { Link, type LinkProps } from '@tanstack/react-router';
import type { ReactNode } from 'react';

type Props = {
  to: LinkProps['to'];
  icon: ReactNode;
  label: string;
  exact?: boolean;
  badge?: ReactNode;
};

export function HeaderNavLink({ to, icon, label, exact = false, badge }: Props) {
  return (
    <Link
      activeOptions={{ exact }}
      className={[
        'inline-flex h-9 items-center gap-2 rounded-md px-2.5 text-sm font-medium whitespace-nowrap text-muted sm:px-3',
        'transition-[background-color,color,box-shadow] duration-150 ease-press',
        'outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring',
        'hover:bg-surface-subtle hover:text-ink [&>svg]:size-4.5 [&>svg]:shrink-0',
        'data-[status=active]:bg-surface data-[status=active]:text-ink data-[status=active]:shadow-ledge-sm',
        'data-[status=active]:inset-ring data-[status=active]:inset-ring-line',
        'data-[status=active]:[&>svg]:text-accent',
      ].join(' ')}
      to={to}
    >
      {icon}
      <span className="max-sm:sr-only">{label}</span>
      {badge}
    </Link>
  );
}
