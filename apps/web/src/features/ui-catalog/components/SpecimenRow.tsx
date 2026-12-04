import type { ReactNode } from 'react';

import { Text } from '@monostack-kit/ui';

type Props = {
  label: string;
  children: ReactNode;
};

export function SpecimenRow({ label, children }: Props) {
  return (
    <div className="grid gap-3 border-t border-line py-5 first:border-t-0 first:pt-0 last:pb-0 sm:grid-cols-[9rem_1fr] sm:items-center">
      <Text tone="muted" variant="caption">
        {label}
      </Text>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}
