import { useState } from 'react';

import { ComboboxField, type ComboboxOption } from '@stack88/ui';

const TOPICS = ['Accessibility', 'Backend', 'Design', 'Frontend', 'Security', 'Testing'].map(
  (label) => ({ value: label.toLowerCase(), label }),
);

export function ComboboxSpecimen() {
  const [value, setValue] = useState<ComboboxOption[]>(TOPICS.slice(0, 2));

  return (
    <ComboboxField
      description="Pick up to 4."
      emptyMessage="No topics match your search."
      label="Topics"
      max={4}
      onValueChange={setValue}
      options={TOPICS}
      placeholder="Search topics…"
      removeLabel={(label) => `Remove ${label}`}
      value={value}
    />
  );
}
