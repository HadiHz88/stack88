import { useState } from 'react';

import {
  createSelectionColumn,
  createServerColumnHelper,
  useServerTable,
} from '@project-manager/table';
import { Avatar, Badge, Text } from '@project-manager/ui';

import { CATALOG_MEMBERS_DEFAULT_SORT } from '$/features/ui-catalog/model/ui-catalog.constants';
import type {
  CatalogMember,
  CatalogMemberRole,
  CatalogMembersSearch,
} from '$/features/ui-catalog/model/ui-catalog.types';
import { queryCatalogMembers } from '$/features/ui-catalog/utils/ui-catalog-members.utils';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

const column = createServerColumnHelper<CatalogMember>();

export function useCatalogMembersTable() {
  const locale = useLocale();
  const [search, setSearch] = useState<CatalogMembersSearch>({});
  const page = queryCatalogMembers(search);
  const changeSearch = (patch: CatalogMembersSearch) =>
    setSearch((previous) => ({ ...previous, ...patch }));
  const table = useServerTable({
    data: page.rows,
    columns: column.columns([
      createSelectionColumn<CatalogMember>((member) => member.name),
      column.accessor('name', {
        header: 'Member',
        enableHiding: false,
        meta: { className: 'w-full max-w-0' },
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar name={row.original.name} size="sm" />
            <div className="min-w-0">
              <Text className="truncate" variant="label">
                {row.original.name}
              </Text>
              <Text className="truncate" variant="caption">
                {row.original.email}
              </Text>
            </div>
          </div>
        ),
      }),
      column.accessor('role', {
        header: 'Role',
        meta: { className: 'max-sm:hidden' },
        cell: ({ row }) => (
          <Badge variant={row.original.role === 'Admin' ? 'accent' : 'neutral'}>
            {row.original.role}
          </Badge>
        ),
      }),
      column.accessor('joined', {
        header: 'Joined',
        meta: { className: 'whitespace-nowrap text-muted max-md:hidden' },
        cell: ({ row }) => formatLongDate(row.original.joined, locale),
      }),
    ]),
    rowCount: page.total,
    search,
    onSearchChange: changeSearch,
    getRowId: (member) => member.id,
    defaultSort: CATALOG_MEMBERS_DEFAULT_SORT,
    enableRowSelection: true,
  });

  return {
    table,
    role: search.role,
    setRole: (role: CatalogMemberRole | undefined) => {
      table.resetRowSelection();
      changeSearch({ role, page: undefined });
    },
  };
}
