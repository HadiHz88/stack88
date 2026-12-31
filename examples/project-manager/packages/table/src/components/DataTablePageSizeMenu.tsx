import type { RowData } from '@tanstack/react-table';

import {
  Button,
  Menu,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from '@project-manager/ui';
import { CaretUpDownIcon } from '@project-manager/ui/icons';

import { useTableLabels } from '../hooks/useTableLabels.js';
import { TABLE_PAGE_SIZES } from '../model/table.constants.js';
import type { ServerTable } from '../model/table.types.js';

type Props<TData extends RowData> = {
  table: ServerTable<TData>;
};

export function DataTablePageSizeMenu<TData extends RowData>({ table }: Props<TData>) {
  const labels = useTableLabels();
  const { pageSize } = table.state.pagination;

  return (
    <Menu>
      <MenuTrigger render={<Button size="sm" variant="ghost" />}>
        {labels.pageSize(pageSize)}
        <CaretUpDownIcon aria-hidden="true" className="size-3.5" weight="bold" />
      </MenuTrigger>
      <MenuContent align="start" className="min-w-40" side="top">
        <MenuRadioGroup
          onValueChange={(next) => table.setPageSize(Number(next))}
          value={String(pageSize)}
        >
          {TABLE_PAGE_SIZES.map((size) => (
            <MenuRadioItem key={size} value={String(size)}>
              {labels.pageSize(size)}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
