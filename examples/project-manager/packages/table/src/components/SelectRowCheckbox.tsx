import { Checkbox } from '@project-manager/ui';

import { useTableLabels } from '../hooks/useTableLabels.js';

type Props = {
  checked: boolean;
  disabled: boolean;
  name: string;
  onCheckedChange: (checked: boolean) => void;
};

export function SelectRowCheckbox({ checked, disabled, name, onCheckedChange }: Props) {
  const labels = useTableLabels();

  return (
    <Checkbox
      aria-label={labels.selectRow(name)}
      checked={checked}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
    />
  );
}
