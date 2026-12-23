import { useState } from 'react';

import { ComboboxField, SelectField, type ComboboxOption } from '@stack88/ui';

const ROLES = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'owner', label: 'Owner (only one per team)', disabled: true },
];

const TOPICS = [
  { value: 'accessibility', label: 'Accessibility' },
  { value: 'backend', label: 'Backend' },
  { value: 'design', label: 'Design' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'security', label: 'Security' },
];

export function ChoiceExample() {
  const [role, setRole] = useState<string | null>(null);
  const [topics, setTopics] = useState<ComboboxOption[]>(TOPICS.slice(0, 2));

  return (
    <div className="flex max-w-sm flex-col gap-4">
      <SelectField
        label="Role"
        onValueChange={setRole}
        options={ROLES}
        placeholder="Choose a role"
        value={role}
      />
      <ComboboxField
        description="Pick up to 3."
        emptyMessage="No topics match your search."
        label="Topics"
        max={3}
        onValueChange={setTopics}
        options={TOPICS}
        placeholder="Search topics…"
        removeLabel={(label) => `Remove ${label}`}
        value={topics}
      />
    </div>
  );
}
