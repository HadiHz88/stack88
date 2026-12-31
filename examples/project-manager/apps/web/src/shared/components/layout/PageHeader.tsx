import type { ReactNode } from 'react';

import { Text } from '@project-manager/ui';

type Props = {
  title: string;
  description: string;
  breadcrumbs?: ReactNode;
  actions?: ReactNode;
};

export function PageHeader({ title, description, breadcrumbs, actions }: Props) {
  return (
    <header className="space-y-5">
      {breadcrumbs}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="title">
            {title}
          </Text>
          <Text tone="muted" variant="body">
            {description}
          </Text>
        </div>
        {actions}
      </div>
    </header>
  );
}
