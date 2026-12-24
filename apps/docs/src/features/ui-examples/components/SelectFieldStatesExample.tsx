import { useState } from 'react';

import { SelectField } from '@stack88/ui';

const PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team' },
  { value: 'enterprise', label: 'Enterprise (contact us)', disabled: true },
];

export function SelectFieldStatesExample() {
  const [plan, setPlan] = useState<string | null>('free');

  return (
    <div className="flex max-w-xs flex-col gap-4">
      <SelectField label="Plan" onValueChange={setPlan} options={PLANS} value={plan} />
      <SelectField disabled label="Disabled" onValueChange={setPlan} options={PLANS} value={plan} />
      <SelectField
        label="Read-only"
        onValueChange={setPlan}
        options={PLANS}
        readOnly
        value={plan}
      />
    </div>
  );
}
