import { useState } from 'react';

import { ComboboxField, type ComboboxOption } from '@stack88/ui';

const TOPICS = [
  { value: 'accessibility', label: 'Accessibility' },
  { value: 'backend', label: 'Backend' },
  { value: 'design', label: 'Design' },
  { value: 'frontend', label: 'Frontend' },
  { value: 'security', label: 'Security' },
];

export function ComboboxFieldExample() {
  const [topics, setTopics] = useState<ComboboxOption[]>(TOPICS.slice(0, 2));

  return (
    <div className="max-w-sm">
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
