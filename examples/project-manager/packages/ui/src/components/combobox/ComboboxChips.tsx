import { Combobox } from '@base-ui/react/combobox';
import { CaretDownIcon, XIcon } from '@phosphor-icons/react';

import { comboboxVariants } from './combobox.styles.js';
import type { ComboboxChipsProps } from './combobox.types.js';

export function ComboboxChips({
  label,
  value,
  removeLabel,
  placeholder,
  invalid,
}: ComboboxChipsProps) {
  const styles = comboboxVariants({ invalid });
  const isEmpty = value.length === 0;

  return (
    <Combobox.InputGroup className={styles.group()}>
      <Combobox.Chips aria-label={isEmpty ? undefined : label} className={styles.chips()}>
        {value.map((option) => (
          <Combobox.Chip aria-label={option.label} className={styles.chip()} key={option.value}>
            <span className="truncate">{option.label}</span>
            <Combobox.ChipRemove
              aria-label={removeLabel(option.label)}
              className={styles.chipRemove()}
            >
              <XIcon aria-hidden="true" className="size-3" weight="bold" />
            </Combobox.ChipRemove>
          </Combobox.Chip>
        ))}
        <Combobox.Input
          aria-invalid={invalid || undefined}
          className={styles.input()}
          onKeyDown={(event) => {
            // Base UI lets Enter submit the form when no option is highlighted, which would send it
            // while someone is still searching.
            if (event.key === 'Enter' && event.currentTarget.value !== '') {
              event.preventDefault();
            }
          }}
          placeholder={isEmpty ? placeholder : undefined}
        />
      </Combobox.Chips>
      <Combobox.Icon className={styles.icon()}>
        <CaretDownIcon aria-hidden="true" className="size-4" />
      </Combobox.Icon>
    </Combobox.InputGroup>
  );
}
