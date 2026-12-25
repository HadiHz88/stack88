---
title: 'Filters'
description: 'Narrows a list to one value, with the choice shown on the button.'
section: 'Tables'
order: 2
component:
  folder: filter-menu
  baseUi: menu
  types: [FilterMenuProps, FilterMenuOption, FilterComboboxProps, ComboboxOption]
---

## Usage

```tsx
import { FilterCombobox, FilterMenu } from '@stack88/ui';

<FilterMenu
  allLabel="Every role"
  label="Role"
  onValueChange={setRole}
  options={ROLES}
  value={role}
/>;
```

`allLabel` is the first option, which turns the filter off. For a `FilterMenu` that is an empty string,
and for a `FilterCombobox` it is `null`.

`FilterCombobox` has a search box. Its `value` is the whole option, so its name stays on the button when
the options change. To search on a server, use `onSearchChange` and `loading`, as in a
[combobox field](/ui/combobox-field/). It is in `packages/ui/src/components/filter-combobox`.

## When to use it

Use them above a list, beside its search. A `FilterMenu` suits up to about ten options, and a
`FilterCombobox` a longer list.

In a [data table](/ui/data-table/), pass them as `filters` and keep the choice in the address.

In a form, use a [select field](/ui/select-field/) or a [combobox field](/ui/combobox-field/), which
have a label and an error.
