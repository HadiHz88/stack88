import { Checkbox } from '@monostack-kit/ui';

import { useTableLabels } from '../hooks/useTableLabels.js';

type Props = {
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function SelectRowCheckbox({ checked, disabled, onCheckedChange }: Props) {
  const labels = useTableLabels();

  return (
    <Checkbox
      aria-label={labels.selectRow}
      checked={checked}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
    />
  );
}
