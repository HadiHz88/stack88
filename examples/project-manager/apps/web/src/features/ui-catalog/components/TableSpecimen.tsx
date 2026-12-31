import { Avatar, Badge, Card, tableVariants, Text } from '@project-manager/ui';

import { TABLE_SAMPLE_ROWS } from '$/features/ui-catalog/model/ui-catalog.constants';

const table = tableVariants();

export function TableSpecimen() {
  return (
    <Card className="overflow-hidden" padding="none">
      <table className={table.root()}>
        <thead className={table.head()}>
          <tr>
            <th className={table.headerCell()} scope="col">
              Member
            </th>
            <th className={table.headerCell()} scope="col">
              Role
            </th>
            <th className={table.headerCell({ className: 'max-sm:hidden' })} scope="col">
              Joined
            </th>
          </tr>
        </thead>
        <tbody>
          {TABLE_SAMPLE_ROWS.map((row) => (
            <tr className={table.row()} key={row.email}>
              <td className={table.cell()}>
                <div className="flex items-center gap-3">
                  <Avatar name={row.name} size="sm" />
                  <div>
                    <Text variant="label">{row.name}</Text>
                    <Text variant="caption">{row.email}</Text>
                  </div>
                </div>
              </td>
              <td className={table.cell()}>
                <Badge variant={row.role === 'Admin' ? 'accent' : 'neutral'}>{row.role}</Badge>
              </td>
              <td className={table.cell({ className: 'text-muted max-sm:hidden' })}>
                {row.joined}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
