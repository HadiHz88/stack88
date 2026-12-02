import type { ReactNode } from 'react';

type Props = {
  title: string;
  children: ReactNode;
};

export function SurfaceCard({ title, children }: Props) {
  return (
    <section className="space-y-3 rounded-md border border-line bg-surface p-6">
      <h2 className="text-xs font-semibold tracking-[0.2em] text-muted uppercase">{title}</h2>
      {children}
    </section>
  );
}
