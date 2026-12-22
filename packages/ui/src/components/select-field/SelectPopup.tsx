import { Select } from '@base-ui/react/select';
import { CheckIcon } from '@phosphor-icons/react';

import { listboxVariants } from '../listbox/listbox.styles.js';
import type { SelectPopupProps } from './select-field.types.js';

const styles = listboxVariants();

export function SelectPopup({ options }: SelectPopupProps) {
  return (
    <Select.Portal>
      <Select.Positioner alignItemWithTrigger={false} className="z-50" sideOffset={6}>
        <Select.Popup className={styles.popup()}>
          <Select.List className={styles.list()}>
            {options.map((option) => (
              <Select.Item
                className={styles.option()}
                disabled={option.disabled}
                key={option.value}
                value={option.value}
              >
                <Select.ItemText className={styles.optionText()}>{option.label}</Select.ItemText>
                <Select.ItemIndicator className={styles.optionIndicator()}>
                  <CheckIcon aria-hidden="true" className="size-4" weight="bold" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.List>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  );
}
