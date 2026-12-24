import { useState } from 'react';

import {
  Button,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuTrigger,
  Text,
} from '@stack88/ui';
import { ColumnsIcon } from '@stack88/ui/icons';

const COLUMNS = ['Role', 'Team', 'Joined'];

export function MenuCheckboxExample() {
  const [visible, setVisible] = useState(['Role', 'Joined']);

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Menu>
        <MenuTrigger render={<Button variant="outline" />}>
          <ColumnsIcon aria-hidden="true" className="size-4" />
          Columns
        </MenuTrigger>
        <MenuContent align="start">
          <MenuGroup>
            <MenuGroupLabel>Show</MenuGroupLabel>
            {COLUMNS.map((column) => (
              <MenuCheckboxItem
                checked={visible.includes(column)}
                key={column}
                onCheckedChange={(checked) =>
                  setVisible((current) =>
                    checked ? [...current, column] : current.filter((name) => name !== column),
                  )
                }
              >
                {column}
              </MenuCheckboxItem>
            ))}
          </MenuGroup>
        </MenuContent>
      </Menu>
      <Text tone="muted" variant="small">
        {COLUMNS.filter((column) => visible.includes(column)).join(', ') || 'No columns'}
      </Text>
    </div>
  );
}
