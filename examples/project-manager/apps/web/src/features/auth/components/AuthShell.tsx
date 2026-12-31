import type { ReactNode } from 'react';

import { Separator } from '@project-manager/ui';

import { AuthAside } from '$/features/auth/components/AuthAside';
import { BrandLink } from '$/shared/components/layout/BrandLink';
import { LocaleSwitcher } from '$/shared/components/LocaleSwitcher';
import { ThemeToggle } from '$/shared/components/ThemeToggle';

type Props = {
  children: ReactNode;
};

export function AuthShell({ children }: Props) {
  return (
    <div className="grid min-h-svh bg-canvas text-ink lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-gutter">
        <header
          className="flex h-16 items-center justify-between gap-4 mac-window:pl-14"
          data-tauri-drag-region="deep"
        >
          <BrandLink />
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Separator orientation="vertical" />
            <LocaleSwitcher />
          </div>
        </header>
        <main className="grid flex-1 place-items-center py-12">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
      <AuthAside />
    </div>
  );
}
