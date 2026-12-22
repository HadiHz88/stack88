import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { BreadcrumbItem, breadcrumbLinkVariants } from '@stack88/ui';

import { PageBreadcrumbs } from '$/shared/components/layout/PageBreadcrumbs';

type Props = {
  current?: string;
  children?: ReactNode;
};

export function PostsBreadcrumbs({ current, children }: Props) {
  const { t } = useTranslation('posts');

  return (
    <PageBreadcrumbs current={current}>
      <BreadcrumbItem>
        <Link className={breadcrumbLinkVariants()} to="/posts">
          {t('title')}
        </Link>
      </BreadcrumbItem>
      {children}
    </PageBreadcrumbs>
  );
}
