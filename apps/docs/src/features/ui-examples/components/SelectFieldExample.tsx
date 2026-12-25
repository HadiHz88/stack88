import { useState } from 'react';

import { SelectField } from '@stack88/ui';

const ROLES = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'admin', label: 'Admin' },
];

export function SelectFieldExample() {
  const [role, setRole] = useState<string | null>('viewer');

  return (
    <div className="max-w-xs">
      <SelectField
        description="You can change this later."
        label="Role"
        onValueChange={setRole}
        options={ROLES}
        value={role}
      />
    </div>
  );
}
