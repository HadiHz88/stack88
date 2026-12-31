import { useState } from 'react';

import { Card, CheckboxField, SwitchField } from '@project-manager/ui';

import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';

export function ToggleSpecimen() {
  const [isDigestOn, setDigestOn] = useState(true);
  const [isAccepted, setAccepted] = useState(false);

  return (
    <Card>
      <SpecimenRow label="switch">
        <div className="flex w-full max-w-sm flex-col gap-4">
          <SwitchField
            checked={isDigestOn}
            description="A summary of the week, every Monday."
            label="Weekly digest"
            onCheckedChange={setDigestOn}
          />
          <SwitchField disabled label="Managed by your team" />
        </div>
      </SpecimenRow>
      <SpecimenRow label="checkbox">
        <div className="flex w-full max-w-sm flex-col gap-4">
          <CheckboxField
            checked={isAccepted}
            description="You can read them again at any time."
            error={isAccepted ? undefined : 'Accept the terms to go on.'}
            label="I accept the terms"
            onCheckedChange={setAccepted}
          />
          <CheckboxField defaultChecked disabled label="Included in every plan" />
        </div>
      </SpecimenRow>
    </Card>
  );
}
