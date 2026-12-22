import { Select } from '@base-ui/react/select';
import { CaretUpDownIcon } from '@phosphor-icons/react';

import { FieldLayout } from '../form-field/FieldLayout.js';
import { selectTriggerVariants } from './select-field.styles.js';
import type { SelectFieldProps } from './select-field.types.js';
import { SelectPopup } from './SelectPopup.js';

export function SelectField<Value extends string = string>({
  label,
  description,
  error,
  options,
  onValueChange,
  placeholder,
  onBlur,
  triggerRef,
  ...rootProps
}: SelectFieldProps<Value>) {
  return (
    <FieldLayout description={description} error={error} label={label} labelsButton>
      <Select.Root<Value>
        {...rootProps}
        items={options}
        onValueChange={(next) => {
          if (next !== null) {
            onValueChange(next);
          }
        }}
      >
        <Select.Trigger
          aria-invalid={error !== undefined || undefined}
          className={selectTriggerVariants()}
          onBlur={onBlur}
          ref={triggerRef}
        >
          <Select.Value
            className="min-w-0 truncate data-placeholder:text-muted/80"
            placeholder={placeholder}
          />
          <Select.Icon className="flex shrink-0 text-muted">
            <CaretUpDownIcon aria-hidden="true" className="size-4" />
          </Select.Icon>
        </Select.Trigger>
        <SelectPopup options={options} />
      </Select.Root>
    </FieldLayout>
  );
}
