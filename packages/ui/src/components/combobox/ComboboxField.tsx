import { Combobox } from '@base-ui/react/combobox';

import { FieldLayout } from '../form-field/FieldLayout.js';
import type { ComboboxFieldProps } from './combobox.types.js';
import { ComboboxChips } from './ComboboxChips.js';
import { ComboboxPopup } from './ComboboxPopup.js';

export function ComboboxField({
  label,
  description,
  error,
  value,
  options,
  onValueChange,
  onSearchChange,
  removeLabel,
  emptyMessage,
  placeholder,
  max,
  loading = false,
  disabled = false,
}: ComboboxFieldProps) {
  return (
    <FieldLayout description={description} error={error} label={label}>
      <Combobox.Root
        autoHighlight
        disabled={disabled}
        isItemEqualToValue={(option, selected) => option.value === selected.value}
        items={options}
        multiple
        onInputValueChange={(search) => onSearchChange?.(search)}
        onValueChange={(next, details) => {
          // Base UI empties the whole selection on Escape once the popup is closed.
          if (details.reason === 'escape-key') {
            details.cancel();
            return;
          }

          onValueChange(next);
        }}
        value={value}
      >
        <ComboboxChips
          invalid={error !== undefined}
          label={label}
          placeholder={placeholder}
          removeLabel={removeLabel}
          value={value}
        />
        <ComboboxPopup emptyMessage={emptyMessage} loading={loading} max={max} value={value} />
      </Combobox.Root>
    </FieldLayout>
  );
}
