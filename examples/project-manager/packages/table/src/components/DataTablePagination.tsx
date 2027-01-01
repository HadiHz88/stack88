import type { RowData } from '@tanstack/react-table';

import { Pagination } from '@project-manager/ui';

import { useTableLabels } from '../hooks/useTableLabels.js';
import type { ServerTable } from '../model/table.types.js';
import { pageRange } from '../utils/table-search.utils.js';
import { DataTablePageSizeMenu } from './DataTablePageSizeMenu.js';

type Props<TData extends RowData> = {
  table: ServerTable<TData>;
};

export function DataTablePagination<TData extends RowData>({ table }: Props<TData>) {
  const labels = useTableLabels();
  const rowCount = table.getRowCount();
  const { from, to } = pageRange(table.state.pagination, rowCount);

  return (
    <Pagination
      canNext={table.getCanNextPage()}
      canPrevious={table.getCanPreviousPage()}
      className="border-line border-t px-4 py-3 sm:px-6"
      label={labels.pagination}
      nextLabel={labels.nextPage}
      onNext={() => table.nextPage()}
      onPrevious={() => table.previousPage()}
      previousLabel={labels.previousPage}
      summary={labels.range(from, to, rowCount)}
    >
      <DataTablePageSizeMenu table={table} />
    </Pagination>
  );
}
