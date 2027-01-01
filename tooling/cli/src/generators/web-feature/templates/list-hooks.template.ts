import type { DomainNames } from '../../../naming/naming.types.js';

export function listHookTemplate({ scope, domain, entity }: DomainNames): string {
  const feature = `$/features/${domain.kebab}`;

  return `import { useQuery } from '@tanstack/react-query';

import { ${entity.constant}_DEFAULT_SORT } from '${scope}/schemas';
import { useServerTable, type TableSearch } from '${scope}/table';

import { use${entity.pascal}Columns } from '${feature}/hooks/use${entity.pascal}Columns';
import { ${entity.camel}ListQueryOptions } from '${feature}/queries/${domain.kebab}.queries';

export function use${entity.pascal}List(search: TableSearch, onSearchChange: (patch: TableSearch) => void) {
  const { data, isPending, isPlaceholderData, error } = useQuery(${entity.camel}ListQueryOptions(search));
  const table = useServerTable({
    data: data?.items ?? [],
    columns: use${entity.pascal}Columns(),
    rowCount: data?.total ?? 0,
    search,
    onSearchChange,
    getRowId: (${entity.camel}) => ${entity.camel}.id,
    defaultSort: ${entity.constant}_DEFAULT_SORT,
  });

  return { table, isPending, isError: error !== null, isShowingPreviousPage: isPlaceholderData };
}
`;
}

export function columnsHookTemplate({ scope, domain, entity }: DomainNames): string {
  return `import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import type { ${entity.pascal} } from '${scope}/schemas';
import { createServerColumnHelper } from '${scope}/table';
import { linkVariants } from '${scope}/ui';

import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

const column = createServerColumnHelper<${entity.pascal}>();

// A column's id is the field the API sorts by. Use \`column.display\` for one it cannot sort.
export function use${entity.pascal}Columns() {
  const { t } = useTranslation('${domain.kebab}');
  const locale = useLocale();

  return column.columns([
    column.accessor('name', {
      header: t('columns.name'),
      enableHiding: false,
      meta: { className: 'w-full max-w-0' },
      cell: ({ row }) => (
        <Link
          className={linkVariants({ className: 'inline-block max-w-full truncate' })}
          dir="auto"
          params={{ ${entity.camel}Id: row.original.id }}
          to="/${domain.kebab}/$${entity.camel}Id"
        >
          {row.original.name}
        </Link>
      ),
    }),
    column.accessor('createdAt', {
      header: t('columns.created'),
      meta: { className: 'whitespace-nowrap text-muted max-sm:hidden' },
      cell: ({ row }) => formatLongDate(row.original.createdAt, locale),
    }),
  ]);
}
`;
}
