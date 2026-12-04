import type { RowData } from '@tanstack/react-table';

import { SelectAllCheckbox } from '../components/SelectAllCheckbox.js';
import { SelectRowCheckbox } from '../components/SelectRowCheckbox.js';
import { TABLE_SELECTION_COLUMN_ID } from '../model/table.constants.js';
import type { ServerTableColumn } from '../model/table.types.js';

export function createSelectionColumn<TData extends RowData>(
  rowName: (row: TData) => string,
): ServerTableColumn<TData> {
  return {
    id: TABLE_SELECTION_COLUMN_ID,
    enableHiding: false,
    enableSorting: false,
    meta: { className: 'w-px' },
    header: ({ table }) => <SelectAllCheckbox table={table} />,
    // Rows keep one identity while their selection changes, so the checkbox gets plain values
    // that a memoizing compiler cannot hold stale.
    cell: ({ row }) => (
      <SelectRowCheckbox
        checked={row.getIsSelected()}
        name={rowName(row.original)}
        disabled={!row.getCanSelect()}
        onCheckedChange={(checked) => row.toggleSelected(checked)}
      />
    ),
  };
}
