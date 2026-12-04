import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { linkVariants, Separator } from '@monostack-kit/ui';
import { ArrowLeftIcon } from '@monostack-kit/ui/icons';

import { BrandLink } from '$/shared/components/layout/BrandLink';
import { LocaleSwitcher } from '$/shared/components/LocaleSwitcher';
import { ThemeToggle } from '$/shared/components/ThemeToggle';

export function DevHeader() {
  const { t } = useTranslation();

  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md mac-window:ps-16"
      data-tauri-drag-region="deep"
    >
      <div className="mx-auto flex h-16 max-w-page items-center gap-4 px-gutter sm:gap-6">
        <BrandLink />
        <Link className={linkVariants({ size: 'md' })} to="/">
          <ArrowLeftIcon aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          {t('backHome')}
        </Link>
        <div className="ms-auto flex items-center gap-3">
          <ThemeToggle />
          <Separator orientation="vertical" />
          <LocaleSwitcher />
        </div>
      </div>
    </header>
  );
}
