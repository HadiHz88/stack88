import { useState } from 'react';

import { NumberField, OtpField } from '@stack88/ui';

import { CODE_LENGTH } from '~/features/ui-examples/ui-examples.constants';

const STARTING_PRICE = 1499.5;

export function NumberExample() {
  const [price, setPrice] = useState<number | null>(STARTING_PRICE);
  const [code, setCode] = useState('');

  return (
    <div className="flex max-w-sm flex-col gap-4">
      <NumberField
        decrementLabel="Lower the price"
        format={{ style: 'currency', currency: 'EUR' }}
        incrementLabel="Raise the price"
        label="Price"
        locale="en"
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
    </div>
  );
}
