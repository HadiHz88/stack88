import { Combobox } from '@base-ui/react/combobox';
import { CheckIcon } from '@phosphor-icons/react';

import { Spinner } from '../spinner/Spinner.js';
import { comboboxVariants } from './combobox.styles.js';
import type { ComboboxOption, ComboboxPopupProps } from './combobox.types.js';

export function ComboboxPopup({ value, max, emptyMessage, loading }: ComboboxPopupProps) {
  const styles = comboboxVariants();
  const selected = new Set(value.map((option) => option.value));
  const isFull = max !== undefined && value.length >= max;

  return (
    <Combobox.Portal>
      <Combobox.Positioner className="z-50" sideOffset={6}>
        <Combobox.Popup aria-busy={loading || undefined} className={styles.popup()}>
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
                disabled={isFull && !selected.has(option.value)}
                key={option.value}
                value={option}
              >
                <span className="min-w-0 flex-1 break-words">{option.label}</span>
                <Combobox.ItemIndicator className="flex text-accent">
                  <CheckIcon aria-hidden="true" className="size-4" weight="bold" />
                </Combobox.ItemIndicator>
              </Combobox.Item>
            )}
          </Combobox.List>
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  );
}
