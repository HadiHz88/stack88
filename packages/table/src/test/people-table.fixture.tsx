import { useState } from 'react';

import { createServerColumnHelper } from '../columns/column-helper.factory.js';
import { createSelectionColumn } from '../columns/selection-column.factory.js';
import { DataTable } from '../components/DataTable.js';
import { TableLabelsProvider } from '../components/TableLabelsProvider.js';
import { useServerTable } from '../hooks/useServerTable.js';
import type { TableSearch } from '../model/table.types.js';
import { readPagination } from '../utils/table-search.utils.js';
import { TEST_TABLE_LABELS } from './table-labels.fixture.js';

type Person = { id: string; name: string; email: string };

const PEOPLE: Person[] = Array.from({ length: 45 }, (_, index) => ({
  id: String(index + 1),
  name: `Person ${index + 1}`,
  email: `person${index + 1}@example.com`,
}));

const helper = createServerColumnHelper<Person>();

const COLUMNS = helper.columns([
  createSelectionColumn<Person>((person) => person.name),
  helper.accessor('name', { header: 'Name' }),
  helper.accessor('email', { header: 'Email', enableSorting: false }),
]);

type Props = {
  onSearchChange: (patch: TableSearch) => void;
};

// Plays the server and the URL: it keeps the search in state and serves the matching page.
export function PeopleTable({ onSearchChange }: Props) {
  const [search, setSearch] = useState<TableSearch>({});
  const { pageIndex, pageSize } = readPagination(search);
  const matching = PEOPLE.filter((person) => person.name.includes(search.q ?? ''));
  const table = useServerTable({
    data: matching.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
    columns: COLUMNS,
    rowCount: matching.length,
    search,
    onSearchChange: (patch) => {
      onSearchChange(patch);
      setSearch((previous) => ({ ...previous, ...patch }));
    },
    getRowId: (person) => person.id,
    enableRowSelection: true,
  });

  return (
    <TableLabelsProvider labels={TEST_TABLE_LABELS}>
      <DataTable table={table} />
    </TableLabelsProvider>
  );
}
