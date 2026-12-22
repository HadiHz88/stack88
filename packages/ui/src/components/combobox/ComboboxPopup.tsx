import { Combobox } from '@base-ui/react/combobox';

import { listboxVariants } from '../listbox/listbox.styles.js';
import type { ComboboxPopupProps } from './combobox.types.js';
import { ComboboxOptions } from './ComboboxOptions.js';

const styles = listboxVariants();

export function ComboboxPopup({ value, max, emptyMessage, loading }: ComboboxPopupProps) {
  const selected = new Set(value.map((option) => option.value));
  const isFull = max !== undefined && value.length >= max;

  return (
    <Combobox.Portal>
      <Combobox.Positioner className="z-50" sideOffset={6}>
        <Combobox.Popup aria-busy={loading || undefined} className={styles.popup()}>
          <ComboboxOptions
            emptyMessage={emptyMessage}
            isDisabled={(option) => isFull && !selected.has(option.value)}
            loading={loading}
          />
        </Combobox.Popup>
      </Combobox.Positioner>
    </Combobox.Portal>
  );
}
