import { useState } from 'react';

import {
  Button,
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from '@stack88/ui';
import { CaretDownIcon, PencilSimpleIcon, TrashIcon } from '@stack88/ui/icons';

export function MenuExample() {
  const [order, setOrder] = useState('newest');

  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" />}>
        Member actions
        <CaretDownIcon aria-hidden="true" className="size-4" />
      </MenuTrigger>
      <MenuContent align="start">
        <MenuItem>
          <PencilSimpleIcon aria-hidden="true" />
          Rename
        </MenuItem>
        <MenuSeparator />
        <MenuGroup>
          <MenuGroupLabel>Sort members</MenuGroupLabel>
          <MenuRadioGroup onValueChange={setOrder} value={order}>
            <MenuRadioItem value="newest">Newest first</MenuRadioItem>
            <MenuRadioItem value="oldest">Oldest first</MenuRadioItem>
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator />
        <MenuItem tone="danger">
          <TrashIcon aria-hidden="true" />
          Remove member
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
