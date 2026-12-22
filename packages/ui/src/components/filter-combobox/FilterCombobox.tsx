import { Combobox } from '@base-ui/react/combobox';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';

import { cn } from '../../styles/tv.utils.js';
import { Button } from '../button/Button.js';
import { ComboboxOptions } from '../combobox/ComboboxOptions.js';
import { FilterTriggerContent } from '../filter-menu/FilterTriggerContent.js';
import { listboxVariants } from '../listbox/listbox.styles.js';
import { filterComboboxVariants } from './filter-combobox.styles.js';
import type { FilterComboboxProps } from './filter-combobox.types.js';

const listbox = listboxVariants();
const styles = filterComboboxVariants();

export function FilterCombobox({
  label,
  allLabel,
  searchPlaceholder,
  emptyMessage,
  value,
  options,
  onValueChange,
  onSearchChange,
  loading = false,
}: FilterComboboxProps) {
  const all = { value: '', label: allLabel };

  return (
    <Combobox.Root
      autoHighlight
      isItemEqualToValue={(option, selected) => option.value === selected.value}
      items={[all, ...options]}
      onInputValueChange={(search) => onSearchChange?.(search)}
      onValueChange={(next) => onValueChange(next === null || next.value === '' ? null : next)}
      value={value ?? all}
    >
      <Combobox.Trigger aria-label={label} render={<Button size="sm" variant="outline" />}>
        <FilterTriggerContent activeLabel={value?.label} label={label} />
      </Combobox.Trigger>
      <Combobox.Portal>
        <Combobox.Positioner align="start" className="z-50" sideOffset={6}>
          <Combobox.Popup
            aria-busy={loading || undefined}
            aria-label={label}
            className={cn(listbox.popup(), styles.popup())}
          >
            <div className={styles.search()}>
              <MagnifyingGlassIcon aria-hidden="true" className="size-4 shrink-0" />
              <Combobox.Input
                aria-label={searchPlaceholder}
                className={styles.input()}
                placeholder={searchPlaceholder}
              />
            </div>
            <ComboboxOptions emptyMessage={emptyMessage} loading={loading} />
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
