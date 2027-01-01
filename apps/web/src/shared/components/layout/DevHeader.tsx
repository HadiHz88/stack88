import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { linkVariants } from '@stack88/ui';
import { ArrowLeftIcon } from '@stack88/ui/icons';

import { BrandLink } from '$/shared/components/layout/BrandLink';
import { HeaderSettings } from '$/shared/components/layout/HeaderSettings';

export function DevHeader() {
  const { t } = useTranslation();

  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md mac-window:pl-16"
      data-tauri-drag-region="deep"
    >
      <div className="mx-auto flex h-16 max-w-page items-center gap-2 px-gutter sm:gap-6">
        <BrandLink />
        <Link className={linkVariants({ size: 'md', className: 'max-sm:hidden' })} to="/">
          <ArrowLeftIcon aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          {t('backHome')}
        </Link>
        <div className="ms-auto">
          <HeaderSettings />
        </div>
      </div>
    </header>
  );
}
