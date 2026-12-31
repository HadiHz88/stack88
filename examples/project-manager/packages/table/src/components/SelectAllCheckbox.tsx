import type { RowData, Table } from '@tanstack/react-table';

import { Checkbox } from '@project-manager/ui';

import { useTableLabels } from '../hooks/useTableLabels.js';
import type { ServerTableFeatures } from '../model/table.types.js';

type Props<TData extends RowData> = {
  table: Table<ServerTableFeatures, TData>;
};

export function SelectAllCheckbox<TData extends RowData>({ table }: Props<TData>) {
  const labels = useTableLabels();

  return (
    <Checkbox
      aria-label={labels.selectAll}
      checked={table.getIsAllPageRowsSelected()}
      indeterminate={table.getIsSomePageRowsSelected()}
      onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked)}
    />
  );
}
