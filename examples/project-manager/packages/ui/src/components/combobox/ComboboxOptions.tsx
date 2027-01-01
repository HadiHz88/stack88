import { Combobox } from '@base-ui/react/combobox';
import { CheckIcon } from '@phosphor-icons/react';

import { listboxVariants } from '../listbox/listbox.styles.js';
import { Spinner } from '../spinner/Spinner.js';
import type { ComboboxOption, ComboboxOptionsProps } from './combobox.types.js';

const styles = listboxVariants();

export function ComboboxOptions({ isDisabled, emptyMessage, loading }: ComboboxOptionsProps) {
  return (
    <>
      <Combobox.Empty>
        <div className={styles.empty()}>
          {loading ? <Spinner size="sm" /> : null}
          {emptyMessage}
        </div>
      </Combobox.Empty>
      <Combobox.List className={styles.list()}>
        {(option: ComboboxOption) => (
          <Combobox.Item
            className={styles.option()}
            disabled={isDisabled?.(option)}
            key={option.value}
            value={option}
          >
            <span className={styles.optionText()}>{option.label}</span>
            <Combobox.ItemIndicator className={styles.optionIndicator()}>
              <CheckIcon aria-hidden="true" className="size-4" weight="bold" />
            </Combobox.ItemIndicator>
          </Combobox.Item>
        )}
      </Combobox.List>
    </>
  );
}
