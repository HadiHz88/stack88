import type { ReactNode } from 'react';

import { BrandLink } from '$/shared/components/layout/BrandLink';
import { HeaderNav } from '$/shared/components/layout/HeaderNav';

type Props = {
  isAdmin?: boolean;
  account: ReactNode;
};

export function Header({ isAdmin = false, account }: Props) {
  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md mac-window:ps-16"
      data-tauri-drag-region="deep"
    >
      <div className="mx-auto flex h-16 max-w-page items-center gap-4 px-gutter sm:gap-8">
        <BrandLink />
        <div className="flex min-w-0 flex-1 items-center">
          <HeaderNav isAdmin={isAdmin} />
        </div>
        {account}
      </div>
    </header>
  );
}
