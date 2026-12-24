---
title: 'Checkbox'
description: 'A yes or no that waits for its form, alone or in a list.'
section: 'Forms'
order: 9
component:
  folder: checkbox
  baseUi: checkbox
  types: [CheckboxFieldProps, CheckboxProps, ChoiceFieldProps]
---

## Usage

```tsx
import { CheckboxField } from '@stack88/ui';

<CheckboxField checked={accepted} label="I accept the terms" onCheckedChange={setAccepted} />;
```

`CheckboxField` has a label, a description and an error. `Checkbox` is the box alone, for a row of a
table, and needs an `aria-label`.

With a `name`, the form submits `on` when the box is ticked and nothing when it is not. Set `value` to
submit something else.

## When to use it

Use it for a choice that counts when the form is sent, or to pick any number of items from a list.

- When the change happens at once, use a [switch](/ui/switch/).
- When only one option can be picked, use a [radio group](/ui/radio-group/).

Write the label so that ticking means yes. "Do not send me news" makes people think twice.
