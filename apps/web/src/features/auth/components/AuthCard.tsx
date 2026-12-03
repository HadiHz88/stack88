import type { ReactNode } from 'react';

import { Card, Text } from '@monostack-kit/ui';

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
        <Text variant="title">{title}</Text>
        <Text tone="muted" variant="body">
          {subtitle}
        </Text>
      </div>

      <Card>{children}</Card>

      {footer ? (
        <Text className="text-center" tone="muted" variant="body">
          {footer}
        </Text>
      ) : null}
    </div>
  );
}
