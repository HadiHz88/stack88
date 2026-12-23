import { useTranslation } from 'react-i18next';

import type { Category } from '@stack88/schemas';
import { createServerColumnHelper } from '@stack88/table';

import { CategoryActions } from '$/features/categories/components/CategoryActions';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

type Options = {
  onRename: (category: Category) => void;
  onRemove: (category: Category) => void;
};

const column = createServerColumnHelper<Category>();

export function useCategoryColumns({ onRename, onRemove }: Options) {
  const { t } = useTranslation('posts');
  const locale = useLocale();

  return column.columns([
    column.accessor('name', {
      header: t('categories.columns.name'),
      enableHiding: false,
      meta: { className: 'w-full max-w-0 truncate font-medium' },
    }),
    column.accessor('createdAt', {
      header: t('categories.columns.created'),
      meta: { className: 'whitespace-nowrap text-muted max-sm:hidden' },
      cell: ({ row }) => formatLongDate(row.original.createdAt, locale),
    }),
    column.display({
      id: 'actions',
      header: () => <span className="sr-only">{t('categories.columns.actions')}</span>,
      enableHiding: false,
      meta: { className: 'w-px text-end' },
      cell: ({ row }) => (
        <CategoryActions category={row.original} onRemove={onRemove} onRename={onRename} />
      ),
    }),
  ]);
}
