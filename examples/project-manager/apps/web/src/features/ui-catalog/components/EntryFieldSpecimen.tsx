import { useState } from 'react';

import { Card, NumberField, OtpField, SelectField } from '@project-manager/ui';

import {
  CODE_LENGTH,
  ROLE_OPTIONS,
  SAMPLE_PRICE,
  SAMPLE_SEATS,
} from '$/features/ui-catalog/model/ui-catalog.constants';
import { useLocale } from '$/shared/hooks/useLocale';

export function EntryFieldSpecimen() {
  const locale = useLocale();
  const [role, setRole] = useState<string | null>(null);
  const [seats, setSeats] = useState<number | null>(SAMPLE_SEATS);
  const [price, setPrice] = useState<number | null>(SAMPLE_PRICE);
  const [code, setCode] = useState('');

  return (
    <Card>
      <div className="flex flex-col gap-4">
        <SelectField
          label="Role"
          onValueChange={setRole}
          options={ROLE_OPTIONS}
          placeholder="Choose a role"
          value={role}
        />
        <NumberField
          decrementLabel="Fewer seats"
          description="Between 1 and 50."
          incrementLabel="More seats"
          label="Seats"
          locale={locale}
          max={50}
          min={1}
          onValueChange={setSeats}
          value={seats}
        />
        <NumberField
          decrementLabel="Lower the price"
          format={{ style: 'currency', currency: 'EUR' }}
          incrementLabel="Raise the price"
          label="Price"
          locale={locale}
          min={0}
          onValueChange={setPrice}
          value={price}
        />
        <OtpField
          description="Paste the whole code into any box."
          label="Code"
          length={CODE_LENGTH}
          onValueChange={setCode}
          slotLabel={(position, length) => `Digit ${position} of ${length}`}
          value={code}
        />
        <OtpField
          error="This code is incorrect."
          label="Wrong code"
          length={CODE_LENGTH}
          onValueChange={() => undefined}
          readOnly
          slotLabel={(position, length) => `Digit ${position} of ${length}`}
          value="048213"
        />
      </div>
    </Card>
  );
}
