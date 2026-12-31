import { flexRender, type RowData } from '@tanstack/react-table';
import type { ReactNode } from 'react';

import { tableVariants } from '@project-manager/ui';

import type { ServerTable } from '../model/table.types.js';

type Props<TData extends RowData> = {
  table: ServerTable<TData>;
  empty: ReactNode;
};

const styles = tableVariants();

export function DataTableBody<TData extends RowData>({ table, empty }: Props<TData>) {
  const { rows } = table.getRowModel();

  if (rows.length === 0) {
    return (
      <tbody>
        <tr>
          <td
            className="type-small text-muted px-6 py-12 text-center"
            colSpan={table.getVisibleLeafColumns().length}
          >
            {empty}
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {rows.map((row) => (
        <tr className={styles.row()} data-selected={row.getIsSelected() || undefined} key={row.id}>
          {row.getVisibleCells().map((cell) => (
            <td
              className={styles.cell({ className: cell.column.columnDef.meta?.className })}
              key={cell.id}
            >
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}
