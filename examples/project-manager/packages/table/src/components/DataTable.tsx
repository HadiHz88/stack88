import type { RowData } from '@tanstack/react-table';
import type { ReactNode } from 'react';

import { cn, tableVariants } from '@project-manager/ui';

import { useTableLabels } from '../hooks/useTableLabels.js';
import type { ServerTable } from '../model/table.types.js';
import { DataTableBody } from './DataTableBody.js';
import { DataTableHead } from './DataTableHead.js';
import { DataTablePagination } from './DataTablePagination.js';
import { DataTableToolbar } from './DataTableToolbar.js';

type Props<TData extends RowData> = {
  table: ServerTable<TData>;
  filters?: ReactNode;
  selectionActions?: (rows: TData[]) => ReactNode;
  empty?: ReactNode;
  searchLabel?: string;
  isFetching?: boolean;
};

const styles = tableVariants();

export function DataTable<TData extends RowData>({
  table,
  filters,
  selectionActions,
  empty,
  searchLabel,
  isFetching = false,
}: Props<TData>) {
  const labels = useTableLabels();

  return (
    <div className="flex flex-col">
      <DataTableToolbar
        filters={filters}
        searchLabel={searchLabel ?? labels.search}
        selectionActions={selectionActions}
        table={table}
      />
      <div
        aria-busy={isFetching || undefined}
        className={cn('overflow-x-auto transition-opacity', isFetching && 'opacity-60')}
      >
        <table className={styles.root()}>
          <DataTableHead table={table} />
          <DataTableBody empty={empty ?? labels.empty} table={table} />
        </table>
      </div>
      <DataTablePagination table={table} />
    </div>
  );
}
