import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { BreadcrumbItem, breadcrumbLinkVariants, Breadcrumbs } from '@project-manager/ui';

type Props = {
  current?: string;
  children?: ReactNode;
};

export function PageBreadcrumbs({ current, children }: Props) {
  const { t } = useTranslation();

  return (
    <Breadcrumbs label={t('breadcrumb')}>
      <BreadcrumbItem>
        <Link className={breadcrumbLinkVariants()} to="/">
          {t('home')}
        </Link>
      </BreadcrumbItem>
      {children}
      {current === undefined ? null : <BreadcrumbItem current>{current}</BreadcrumbItem>}
    </Breadcrumbs>
  );
}
