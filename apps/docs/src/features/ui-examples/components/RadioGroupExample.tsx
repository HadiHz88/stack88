import { useState } from 'react';

import { RadioCard, RadioGroup } from '@stack88/ui';

import { ACCESS_OPTIONS } from '~/features/ui-examples/ui-examples.constants';

export function RadioGroupExample() {
  const [access, setAccess] = useState('team');

  return (
    <RadioGroup
      aria-label="Who can open the project"
      className="max-w-sm"
      onValueChange={setAccess}
      value={access}
    >
      {ACCESS_OPTIONS.map((option) => (
        <RadioCard key={option.value} {...option} />
      ))}
      <RadioCard
        description="An admin has turned public projects off."
        disabled
        label="Everyone"
        value="public"
      />
    </RadioGroup>
  );
}
