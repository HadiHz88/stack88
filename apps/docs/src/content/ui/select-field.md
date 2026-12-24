---
title: 'Select field'
description: 'Picks one option from a short, fixed list, with its label, description and error.'
section: 'Forms'
order: 7
component:
  folder: select-field
  baseUi: select
  types: [SelectFieldProps, SelectOption, FieldTextProps]
---

## Usage

```tsx
import { SelectField } from '@stack88/ui';

<SelectField
  label="Role"
  onValueChange={setRole}
  options={ROLES}
  placeholder="Choose a role"
  value={role}
/>;
```

`value` is the chosen option's `value`, or `null` while nothing is chosen. Each option has a `value`
your code uses and a `label` people read, so translate the label and never the value.

## When to use it

Use it for a short list that does not change while the page is open, such as a role or a status.

- For two or three short labels, a [segmented control](/ui/segmented-control/) shows them all at once.
- For a long list, or one kept on a server, use a [combobox field](/ui/combobox-field/), so people can type.
- When each option needs a sentence of explanation, use a [radio group](/ui/radio-group/).
