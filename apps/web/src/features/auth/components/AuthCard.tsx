import type { ReactNode } from 'react';

import { Card } from '@monostack-kit/ui';

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthCard({ title, subtitle, children, footer }: Props) {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted">{subtitle}</p>
      </div>

      <Card>{children}</Card>

      {footer ? <p className="text-center text-sm text-muted">{footer}</p> : null}
    </div>
  );
}
