import { useState } from 'react';

import { FilterCombobox, FilterMenu, Text, type ComboboxOption } from '@stack88/ui';

import { MEMBERS } from '~/features/ui-examples/ui-examples.constants';

const ROLES = ['Admin', 'Editor', 'Viewer'].map((role) => ({ value: role, label: role }));
const PEOPLE = MEMBERS.map(({ name }) => ({ value: name, label: name }));

export function FiltersExample() {
  const [role, setRole] = useState('');
  const [person, setPerson] = useState<ComboboxOption | null>(null);
  const matches = MEMBERS.filter(
    (member) =>
      (role === '' || member.role === role) && (person === null || member.name === person.value),
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <FilterMenu
          allLabel="Every role"
          label="Role"
          onValueChange={setRole}
          options={ROLES}
          value={role}
        />
        <FilterCombobox
          allLabel="Everyone"
          emptyMessage="Nobody has that name."
          label="Member"
          onValueChange={setPerson}
          options={PEOPLE}
          searchPlaceholder="Search people…"
          value={person}
        />
      </div>
      <Text aria-live="polite" tone="muted" variant="small">
        {matches.length} of {MEMBERS.length} members
      </Text>
    </div>
  );
}
