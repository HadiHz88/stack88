import { flexRender, type RowData } from '@tanstack/react-table';

import { TableSortButton, tableVariants } from '@project-manager/ui';

import type { ServerTable } from '../model/table.types.js';
import { ariaSort } from '../utils/data-table.utils.js';

type Props<TData extends RowData> = {
  table: ServerTable<TData>;
};

const styles = tableVariants();

export function DataTableHead<TData extends RowData>({ table }: Props<TData>) {
  return (
    <thead className={styles.head()}>
      {table.getHeaderGroups().map((group) => (
        <tr key={group.id}>
          {group.headers.map((header) => {
            const { column } = header;
            const canSort = column.getCanSort();
            const direction = column.getIsSorted();
            const content = header.isPlaceholder
              ? null
              : flexRender(column.columnDef.header, header.getContext());

            return (
              <th
                aria-sort={ariaSort(canSort, direction)}
                className={styles.headerCell({ className: column.columnDef.meta?.className })}
                colSpan={header.colSpan}
                key={header.id}
                scope="col"
              >
                {canSort ? (
                  <TableSortButton direction={direction} onClick={column.getToggleSortingHandler()}>
                    {content}
                  </TableSortButton>
                ) : (
                  content
                )}
              </th>
            );
          })}
        </tr>
      ))}
    </thead>
  );
}
