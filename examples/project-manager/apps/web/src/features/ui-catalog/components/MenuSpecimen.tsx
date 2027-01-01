import { useState } from 'react';

import {
  Button,
  Card,
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from '@project-manager/ui';
import {
  CaretDownIcon,
  CopyIcon,
  PencilSimpleIcon,
  SortAscendingIcon,
  SortDescendingIcon,
  TrashIcon,
} from '@project-manager/ui/icons';

import { FilterSpecimen } from '$/features/ui-catalog/components/FilterSpecimen';
import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';

export function MenuSpecimen() {
  const [order, setOrder] = useState('newest');

  return (
    <Card>
      <SpecimenRow label="actions">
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
            <MenuItem>
              <CopyIcon aria-hidden="true" />
              Copy email
            </MenuItem>
            <MenuItem disabled>
              <CopyIcon aria-hidden="true" />
              Copy ID
            </MenuItem>
            <MenuSeparator />
            <MenuGroup>
              <MenuGroupLabel>Sort members</MenuGroupLabel>
              <MenuRadioGroup onValueChange={setOrder} value={order}>
                <MenuRadioItem icon={<SortDescendingIcon aria-hidden="true" />} value="newest">
                  Newest first
                </MenuRadioItem>
                <MenuRadioItem icon={<SortAscendingIcon aria-hidden="true" />} value="oldest">
                  Oldest first
                </MenuRadioItem>
              </MenuRadioGroup>
            </MenuGroup>
            <MenuSeparator />
            <MenuItem tone="danger">
              <TrashIcon aria-hidden="true" />
              Remove member
            </MenuItem>
          </MenuContent>
        </Menu>
      </SpecimenRow>
      <SpecimenRow label="filters">
        <FilterSpecimen />
      </SpecimenRow>
    </Card>
  );
}
