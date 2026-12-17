import type { RowData } from '@tanstack/react-table';
import type { ReactNode } from 'react';

import { SearchInput } from '@stack88/ui';

import { useSearchDraft } from '../hooks/useSearchDraft.js';
import { useTableLabels } from '../hooks/useTableLabels.js';
import { TABLE_SEARCH_MAX_LENGTH } from '../model/table.constants.js';
import type { ServerTable } from '../model/table.types.js';
import { DataTableColumnsMenu } from './DataTableColumnsMenu.js';

type Props<TData extends RowData> = {
  table: ServerTable<TData>;
  searchLabel: string;
  filters?: ReactNode;
  selectionActions?: (rows: TData[]) => ReactNode;
};

export function DataTableToolbar<TData extends RowData>({
  table,
  searchLabel,
  filters,
  selectionActions,
}: Props<TData>) {
  const labels = useTableLabels();
  const [draft, setDraft] = useSearchDraft(String(table.state.globalFilter ?? ''), (next) =>
    table.setGlobalFilter(next),
  );
  const selected = table.getSelectedRowModel().rows.map((row) => row.original);

  return (
    <div className="border-line flex flex-wrap items-center gap-3 border-b p-4 sm:px-6">
      <SearchInput
        aria-label={searchLabel}
        className="w-full sm:max-w-xs"
        maxLength={TABLE_SEARCH_MAX_LENGTH}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={searchLabel}
        value={draft}
      />
      {filters}
      <div className="ms-auto flex flex-wrap items-center gap-3">
        {selected.length > 0 ? (
          <>
            <span aria-live="polite" className="text-ink text-sm font-medium">
              {labels.selected(selected.length)}
            </span>
            {selectionActions?.(selected)}
          </>
        ) : null}
        <DataTableColumnsMenu table={table} />
      </div>
    </div>
  );
}
