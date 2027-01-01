import { useTranslation } from 'react-i18next';

import type { ProjectPage } from '@project-manager/schemas';
import { Pagination } from '@project-manager/ui';

type Props = {
  projects: ProjectPage;
  onPageChange: (page: number) => void;
};

export function ProjectListPagination({ projects, onPageChange }: Props) {
  const { t } = useTranslation();
  const { page, pageSize, total } = projects;
  const pageCount = Math.ceil(total / pageSize);

  if (pageCount <= 1 && page === 1) {
    return null;
  }

  return (
    <Pagination
      canNext={page < pageCount}
      canPrevious={page > 1}
      className="border-t border-line px-6 py-3"
      label={t('table.pagination')}
      nextLabel={t('table.nextPage')}
      onNext={() => onPageChange(page + 1)}
      onPrevious={() => onPageChange(page - 1)}
      previousLabel={t('table.previousPage')}
      summary={`${page} / ${pageCount}`}
    />
  );
}
