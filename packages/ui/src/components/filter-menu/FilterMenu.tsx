import { Button } from '../button/Button.js';
import { Menu } from '../menu/Menu.js';
import { MenuContent } from '../menu/MenuContent.js';
import { MenuRadioGroup } from '../menu/MenuRadioGroup.js';
import { MenuRadioItem } from '../menu/MenuRadioItem.js';
import { MenuTrigger } from '../menu/MenuTrigger.js';
import type { FilterMenuProps } from './filter-menu.types.js';
import { FilterTriggerContent } from './FilterTriggerContent.js';

export function FilterMenu({ label, allLabel, value, options, onValueChange }: FilterMenuProps) {
  const active = options.find((option) => option.value === value);

  return (
    <Menu>
      <MenuTrigger render={<Button size="sm" variant="outline" />}>
        <FilterTriggerContent activeLabel={active?.label} label={label} />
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
