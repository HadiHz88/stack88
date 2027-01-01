import { useState } from 'react';

import {
  Card,
  RadioCard,
  RadioGroup,
  SegmentedControl,
  SegmentedControlItem,
} from '@project-manager/ui';

import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';
import {
  SEGMENT_OPTIONS,
  SHARE_ACCESS_OPTIONS,
} from '$/features/ui-catalog/model/ui-catalog.constants';
import { LocaleSwitcher } from '$/shared/components/LocaleSwitcher';
import { ThemeToggle } from '$/shared/components/ThemeToggle';

type Segment = (typeof SEGMENT_OPTIONS)[number];

export function ControlSpecimen() {
  const [range, setRange] = useState<Segment>('week');
  const [access, setAccess] = useState<string>('link');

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
      <SpecimenRow label="radio cards">
        <RadioGroup
          aria-label="Access"
          className="w-full max-w-sm"
          onValueChange={setAccess}
          value={access}
        >
          {SHARE_ACCESS_OPTIONS.map((option) => (
            <RadioCard
              description={option.description}
              key={option.value}
              label={option.label}
              value={option.value}
            />
          ))}
        </RadioGroup>
      </SpecimenRow>
    </Card>
  );
}
