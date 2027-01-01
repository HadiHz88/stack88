import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
};

export function FullScreen({ children }: Props) {
  return <main className="grid min-h-svh place-items-center bg-canvas text-ink">{children}</main>;
}
