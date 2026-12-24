import { useState } from 'react';

import { SegmentedControl, SegmentedControlItem } from '@stack88/ui';

const RANGES = ['Day', 'Week', 'Month'] as const;

export function SegmentedControlExample() {
  const [range, setRange] = useState<(typeof RANGES)[number]>('Week');

  return (
    <SegmentedControl aria-label="Range" onValueChange={setRange} value={range}>
      {RANGES.map((option) => (
        <SegmentedControlItem key={option} size="md" value={option}>
          {option}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
