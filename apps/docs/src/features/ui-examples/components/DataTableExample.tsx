import { useState } from 'react';

import {
  createSelectionColumn,
  createServerColumnHelper,
  DataTable,
  TableLabelsProvider,
  useServerTable,
  type TableLabels,
  type TableSearch,
} from '@stack88/table';
import { Badge } from '@stack88/ui';

import {
  MEMBERS_DEFAULT_SORT,
  MEMBERS_PAGE_SIZE,
} from '~/features/ui-examples/ui-examples.constants';
import type { Member } from '~/features/ui-examples/ui-examples.types';
import { queryMembers } from '~/features/ui-examples/ui-examples.utils';

const LABELS: TableLabels = {
  search: 'Search',
  columns: 'Columns',
  selectAll: 'Select every member on this page',
  selectRow: (name) => `Select ${name}`,
  selected: (count) => `${count} selected`,
  pagination: 'Pages',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  range: (from, to, total) => `${from}–${to} of ${total}`,
  pageSize: (size) => `${size} per page`,
  empty: 'No members match your search.',
};

const column = createServerColumnHelper<Member>();

const COLUMNS = column.columns([
  createSelectionColumn<Member>((member) => member.name),
  column.accessor('name', { header: 'Member', enableHiding: false }),
  column.accessor('role', {
    header: 'Role',
    cell: ({ getValue }) => <Badge>{getValue()}</Badge>,
  }),
  column.accessor('joined', { header: 'Joined', meta: { className: 'max-sm:hidden' } }),
]);

export function DataTableExample() {
  const [search, setSearch] = useState<TableSearch>({ pageSize: MEMBERS_PAGE_SIZE });
  const { rows, total } = queryMembers(search);
  const table = useServerTable({
    data: rows,
    columns: COLUMNS,
    rowCount: total,
    search,
    onSearchChange: (patch) => setSearch((previous) => ({ ...previous, ...patch })),
    getRowId: (member) => member.name,
    defaultSort: MEMBERS_DEFAULT_SORT,
    enableRowSelection: true,
  });

  return (
    <TableLabelsProvider labels={LABELS}>
      <DataTable searchLabel="Search members" table={table} />
    </TableLabelsProvider>
  );
}
