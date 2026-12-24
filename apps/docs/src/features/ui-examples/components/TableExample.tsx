import { useState } from 'react';

import { Badge, TableSortButton, tableVariants } from '@stack88/ui';

import { MEMBERS } from '~/features/ui-examples/ui-examples.constants';

const ROWS = 5;

const table = tableVariants();

export function TableExample() {
  const [direction, setDirection] = useState<'asc' | 'desc'>('asc');
  const sign = direction === 'asc' ? 1 : -1;
  const members = MEMBERS.slice(0, ROWS).toSorted(
    (left, right) => left.name.localeCompare(right.name) * sign,
  );

  return (
    <table className={table.root()}>
      <thead className={table.head()}>
        <tr>
          <th
            aria-sort={direction === 'asc' ? 'ascending' : 'descending'}
            className={table.headerCell()}
            scope="col"
          >
            <TableSortButton
              direction={direction}
              onClick={() => setDirection(direction === 'asc' ? 'desc' : 'asc')}
            >
              Member
            </TableSortButton>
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
        {members.map(({ name, role, joined }) => (
          <tr className={table.row()} key={name}>
            <td className={table.cell()}>{name}</td>
            <td className={table.cell()}>
              <Badge>{role}</Badge>
            </td>
            <td className={table.cell({ className: 'text-muted max-sm:hidden' })}>{joined}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
