import { useState } from 'react';

import { Card, SegmentedControl, SegmentedControlItem } from '@monostack-kit/ui';

import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';
import { SEGMENT_OPTIONS } from '$/features/ui-catalog/model/ui-catalog.constants';
import { LocaleSwitcher } from '$/shared/components/LocaleSwitcher';
import { ThemeToggle } from '$/shared/components/ThemeToggle';

type Segment = (typeof SEGMENT_OPTIONS)[number];

export function ControlSpecimen() {
  const [range, setRange] = useState<Segment>('week');

  return (
    <Card>
      <SpecimenRow label="segmented · sm">
        <ThemeToggle />
        <LocaleSwitcher />
      </SpecimenRow>
      <SpecimenRow label="segmented · md">
        <SegmentedControl<Segment> aria-label="Range" onValueChange={setRange} value={range}>
          {SEGMENT_OPTIONS.map((option) => (
            <SegmentedControlItem className="capitalize" key={option} size="md" value={option}>
              {option}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </SpecimenRow>
    </Card>
  );
}
