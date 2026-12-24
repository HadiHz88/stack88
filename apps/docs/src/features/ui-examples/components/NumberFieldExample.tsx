import { useState } from 'react';

import { NumberField } from '@stack88/ui';

const MAX_SEATS = 20;
const STARTING_SEATS = 3;

export function NumberFieldExample() {
  const [seats, setSeats] = useState<number | null>(STARTING_SEATS);

  return (
    <div className="max-w-xs">
      <NumberField
        decrementLabel="Remove a seat"
        description={`From 1 to ${MAX_SEATS}.`}
        incrementLabel="Add a seat"
        label="Seats"
        max={MAX_SEATS}
        min={1}
        onValueChange={setSeats}
        value={seats}
      />
    </div>
  );
}
