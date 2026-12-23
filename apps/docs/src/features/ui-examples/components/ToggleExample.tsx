import { useState } from 'react';

import {
  CheckboxField,
  RadioCard,
  RadioGroup,
  SegmentedControl,
  SegmentedControlItem,
  SwitchField,
} from '@stack88/ui';

import { ACCESS_OPTIONS } from '~/features/ui-examples/ui-examples.constants';

const RANGES = ['Day', 'Week', 'Month'] as const;

export function ToggleExample() {
  const [range, setRange] = useState<(typeof RANGES)[number]>('Week');
  const [access, setAccess] = useState<string>('team');

  return (
    <div className="flex max-w-sm flex-col items-start gap-6">
      <SwitchField
        defaultChecked
        description="A summary of the week, every Monday."
        label="Weekly digest"
      />
      <CheckboxField
        description="You can read them again at any time."
        label="I accept the terms"
      />
      <SegmentedControl aria-label="Range" onValueChange={setRange} value={range}>
        {RANGES.map((option) => (
          <SegmentedControlItem key={option} size="md" value={option}>
            {option}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <RadioGroup aria-label="Access" className="w-full" onValueChange={setAccess} value={access}>
        {ACCESS_OPTIONS.map((option) => (
          <RadioCard key={option.value} {...option} />
        ))}
      </RadioGroup>
    </div>
  );
}
