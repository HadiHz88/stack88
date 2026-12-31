import { useState } from 'react';

import { ComboboxField, type ComboboxOption } from '@project-manager/ui';

import { TOPIC_OPTIONS } from '$/features/ui-catalog/model/ui-catalog.constants';

export function ComboboxSpecimen() {
  const [value, setValue] = useState<ComboboxOption[]>(TOPIC_OPTIONS.slice(0, 2));

  return (
    <ComboboxField
      description="Pick up to 4."
      emptyMessage="No topics match your search."
      label="Topics"
      max={4}
      onValueChange={setValue}
      options={TOPIC_OPTIONS}
      placeholder="Search topics…"
      removeLabel={(label) => `Remove ${label}`}
      value={value}
    />
  );
}
