import { useId, type ReactNode } from 'react';

import { Text } from '@monostack-kit/ui';

type Props = {
  title: string;
  description: string;
  children: ReactNode;
};

export function SettingsSection({ title, description, children }: Props) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="grid gap-x-12 gap-y-5 border-t border-line py-10 first:border-t-0 first:pt-0 last:pb-0 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]"
    >
      <div className="space-y-1.5">
        <Text
          id={headingId}
          render={(props) => <h2 {...props}>{props.children}</h2>}
          variant="subheading"
        >
          {title}
        </Text>
        <Text className="max-w-prose text-sm" tone="muted" variant="body">
          {description}
        </Text>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
