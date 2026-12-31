import { DataTable } from '@project-manager/table';
import { Button, FilterMenu } from '@project-manager/ui';

import { useCatalogMembersTable } from '$/features/ui-catalog/hooks/useCatalogMembersTable';
import { CATALOG_MEMBER_ROLES } from '$/features/ui-catalog/model/ui-catalog.constants';
import { parseCatalogRole } from '$/features/ui-catalog/utils/ui-catalog-members.utils';

const ROLE_OPTIONS = CATALOG_MEMBER_ROLES.map((role) => ({ value: role, label: role }));

export function DataTableSpecimen() {
  const { table, role, setRole } = useCatalogMembersTable();

  return (
    <DataTable
      filters={
        <FilterMenu
          allLabel="All"
          label="Role"
          onValueChange={(value) => setRole(parseCatalogRole(value))}
          options={ROLE_OPTIONS}
          value={role ?? ''}
        />
      }
      searchLabel="Search members"
      selectionActions={() => (
        <Button onClick={() => table.resetRowSelection()} size="sm" variant="ghost">
          Clear
        </Button>
      )}
      table={table}
    />
  );
}
