import { useTranslation } from 'react-i18next';

import type { PostSummary } from '@stack88/schemas';
import { createServerColumnHelper } from '@stack88/table';

import { PostCategoriesCell } from '$/features/posts/components/PostCategoriesCell';
import { PostTitleCell } from '$/features/posts/components/PostTitleCell';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

const column = createServerColumnHelper<PostSummary>();

// Column ids double as the posts API's sort keys, so a sortable column keeps its field name; the
// others are display columns, which never offer sorting.
export function usePostColumns() {
  const { t } = useTranslation('posts');
  const locale = useLocale();

  return column.columns([
    column.accessor('title', {
      header: t('columns.title'),
      enableHiding: false,
      meta: { className: 'w-full max-w-0' },
      cell: ({ row }) => <PostTitleCell post={row.original} />,
    }),
    column.display({
      id: 'categories',
      header: t('columns.categories'),
      meta: { className: 'whitespace-nowrap max-md:hidden' },
      cell: ({ row }) => <PostCategoriesCell categories={row.original.categories} />,
    }),
    column.display({
      id: 'author',
      header: t('columns.author'),
      meta: { className: 'whitespace-nowrap max-sm:hidden' },
      cell: ({ row }) => row.original.author.name,
    }),
    column.accessor('createdAt', {
      header: t('columns.created'),
      meta: { className: 'whitespace-nowrap text-muted max-lg:hidden' },
      cell: ({ row }) => formatLongDate(row.original.createdAt, locale),
    }),
  ]);
}
