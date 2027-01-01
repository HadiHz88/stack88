import type { ReactNode } from 'react';

import { Text } from '@stack88/ui';

type Props = {
  title: string;
  body: string;
  children: ReactNode;
};

export function PageMessage({ title, body, children }: Props) {
  return (
    <section className="mx-auto max-w-xl space-y-4 px-6 py-24 text-center">
      <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="title">
        {title}
      </Text>
      <Text tone="muted" variant="body">
        {body}
      </Text>
      {children}
    </section>
  );
}
