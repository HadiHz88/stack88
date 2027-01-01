import type { ReactNode } from 'react';

import { Card, Text } from '@project-manager/ui';

import { AuthHeading } from '$/features/auth/components/AuthHeading';

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthCard({ title, subtitle, children, footer }: Props) {
  return (
    <div className="space-y-6">
      <AuthHeading subtitle={subtitle} title={title} />

      <Card>{children}</Card>

      {footer ? (
        <Text tone="muted" variant="body">
          {footer}
        </Text>
      ) : null}
    </div>
  );
}
