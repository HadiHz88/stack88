import { ChoiceLayout } from '../form-field/ChoiceLayout.js';
import { Checkbox } from './Checkbox.js';
import type { CheckboxFieldProps } from './checkbox.types.js';

export function CheckboxField({
  label,
  description,
  error,
  disabled,
  className,
  ...checkboxProps
}: CheckboxFieldProps) {
  return (
    <ChoiceLayout
      className={className}
      controlSide="start"
      description={description}
      disabled={disabled}
      error={error}
      label={label}
    >
      <Checkbox {...checkboxProps} />
    </ChoiceLayout>
  );
}
