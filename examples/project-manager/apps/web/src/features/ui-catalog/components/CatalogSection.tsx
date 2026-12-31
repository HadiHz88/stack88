import type { ReactNode } from 'react';

import { Text } from '@project-manager/ui';

type Props = {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function CatalogSection({ id, title, description, children }: Props) {
  return (
    <section aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-6" id={id}>
      <div className="max-w-prose space-y-1.5">
        <Text id={`${id}-title`} variant="heading">
          {title}
        </Text>
        <Text tone="muted">{description}</Text>
      </div>
      {children}
    </section>
  );
}
