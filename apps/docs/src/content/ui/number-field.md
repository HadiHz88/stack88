---
title: 'Number field'
description: 'A number with buttons to step it, written the way the reader’s language writes numbers.'
section: 'Forms'
order: 5
component:
  folder: number-field
  baseUi: number-field
  types: [NumberFieldProps, FieldTextProps]
---

## Usage

```tsx
import { NumberField } from '@stack88/ui';

<NumberField
  decrementLabel="Remove a seat"
  incrementLabel="Add a seat"
  label="Seats"
  locale={locale}
  max={20}
  min={1}
  onValueChange={setSeats}
  value={seats}
/>;
```

`value` is a number, or `null` when the field is empty. An empty field is not zero, so check for `null`
before you do any arithmetic.

`format` takes the options of `Intl.NumberFormat`. Pass the app's language as `locale`, or the field
uses the browser's.

A number typed outside `min` and `max` moves to the nearest one when people leave the field.

## When to use it

Use it for an amount: seats, a price, a percentage. The buttons suit small numbers that people adjust
by one or two.

A phone number, a postcode and a card number are not amounts, even though they are digits. Use a
[form field](/ui/form-field/) with `inputMode="numeric"`, so a leading zero stays.
