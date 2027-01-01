import type { RowData } from '@tanstack/react-table';

import { Button, Menu, MenuCheckboxItem, MenuContent, MenuTrigger } from '@project-manager/ui';
import { SlidersHorizontalIcon } from '@project-manager/ui/icons';

import { useTableLabels } from '../hooks/useTableLabels.js';
import type { ServerTable } from '../model/table.types.js';
import { columnLabel } from '../utils/data-table.utils.js';

type Props<TData extends RowData> = {
  table: ServerTable<TData>;
};

export function DataTableColumnsMenu<TData extends RowData>({ table }: Props<TData>) {
  const labels = useTableLabels();
  const columns = table.getAllLeafColumns().filter((column) => column.getCanHide());

  if (columns.length === 0) {
    return null;
  }

  return (
    <Menu>
      <MenuTrigger render={<Button size="sm" variant="outline" />}>
        <SlidersHorizontalIcon aria-hidden="true" className="text-muted size-4" />
        {labels.columns}
      </MenuTrigger>
      <MenuContent>
        {columns.map((column) => (
          <MenuCheckboxItem
            checked={column.getIsVisible()}
            key={column.id}
            onCheckedChange={(visible) => column.toggleVisibility(visible)}
          >
            {columnLabel(column.id, column.columnDef.header, column.columnDef.meta?.label)}
          </MenuCheckboxItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
