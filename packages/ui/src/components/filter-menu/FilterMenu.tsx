import { FunnelSimpleIcon } from '@phosphor-icons/react';

import { Button } from '../button/Button.js';
import { Menu } from '../menu/Menu.js';
import { MenuContent } from '../menu/MenuContent.js';
import { MenuRadioGroup } from '../menu/MenuRadioGroup.js';
import { MenuRadioItem } from '../menu/MenuRadioItem.js';
import { MenuTrigger } from '../menu/MenuTrigger.js';
import type { FilterMenuProps } from './filter-menu.types.js';

export function FilterMenu({ label, allLabel, value, options, onValueChange }: FilterMenuProps) {
  const active = options.find((option) => option.value === value);

  return (
    <Menu>
      <MenuTrigger render={<Button size="sm" variant="outline" />}>
        <FunnelSimpleIcon aria-hidden="true" className="size-4 text-muted" />
        {label}
        {active === undefined ? null : (
          <span className="border-s border-line ps-2 text-accent">{active.label}</span>
        )}
      </MenuTrigger>
      <MenuContent align="start">
        <MenuRadioGroup onValueChange={onValueChange} value={value}>
          <MenuRadioItem value="">{allLabel}</MenuRadioItem>
          {options.map((option) => (
            <MenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
