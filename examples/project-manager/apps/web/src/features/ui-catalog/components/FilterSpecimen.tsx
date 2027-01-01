import { useState } from 'react';

import { FilterCombobox, FilterMenu, type ComboboxOption } from '@project-manager/ui';

import { ROLE_OPTIONS, TOPIC_OPTIONS } from '$/features/ui-catalog/model/ui-catalog.constants';

export function FilterSpecimen() {
  const [role, setRole] = useState('editor');
  const [topic, setTopic] = useState<ComboboxOption | null>(null);

  return (
    <>
      <FilterMenu
        allLabel="All"
        label="Role"
        onValueChange={setRole}
        options={ROLE_OPTIONS}
        value={role}
      />
      <FilterCombobox
        allLabel="All"
        emptyMessage="No topics match your search."
        label="Topic"
        onValueChange={setTopic}
        options={TOPIC_OPTIONS}
        searchPlaceholder="Search topics…"
        value={topic}
      />
    </>
  );
}
