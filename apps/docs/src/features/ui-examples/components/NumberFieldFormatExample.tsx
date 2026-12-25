import { useState } from 'react';

import { NumberField, Text } from '@stack88/ui';

const STARTING_PRICE = 1499.5;
const STARTING_DISCOUNT = 0.15;

export function NumberFieldFormatExample() {
  const [price, setPrice] = useState<number | null>(STARTING_PRICE);
  const [discount, setDiscount] = useState<number | null>(STARTING_DISCOUNT);

  return (
    <div className="flex max-w-xs flex-col gap-4">
      <NumberField
        decrementLabel="Lower the price"
        format={{ style: 'currency', currency: 'EUR' }}
        incrementLabel="Raise the price"
        label="Price, in French"
        locale="fr"
        min={0}
        onValueChange={setPrice}
        value={price}
      />
      <NumberField
        decrementLabel="Lower the discount"
        format={{ style: 'percent' }}
        incrementLabel="Raise the discount"
        label="Discount"
        locale="en"
        max={1}
        min={0}
        onValueChange={setDiscount}
        step={0.05}
        value={discount}
      />
      <Text tone="muted" variant="small">
        Your code gets {String(price)} and {String(discount)}.
      </Text>
    </div>
  );
}
