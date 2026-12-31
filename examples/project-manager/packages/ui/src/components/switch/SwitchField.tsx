import { ChoiceLayout } from '../form-field/ChoiceLayout.js';
import { Switch } from './Switch.js';
import type { SwitchFieldProps } from './switch.types.js';

export function SwitchField({
  label,
  description,
  error,
  disabled,
  className,
  ...switchProps
}: SwitchFieldProps) {
  return (
    <ChoiceLayout
      className={className}
      controlSide="end"
      description={description}
      disabled={disabled}
      error={error}
      label={label}
    >
      <Switch {...switchProps} />
    </ChoiceLayout>
  );
}
