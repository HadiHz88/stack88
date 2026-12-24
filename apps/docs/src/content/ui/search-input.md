---
title: 'Search input'
description: 'A box that filters what is on the page, with a magnifying glass and no visible label.'
section: 'Forms'
order: 4
component:
  folder: search-input
  baseUi: input
  types: [SearchInputProps, InputProps]
---

## Usage

```tsx
import { SearchInput } from '@stack88/ui';

<SearchInput
  aria-label="Search members"
  onChange={(event) => setQuery(event.target.value)}
  placeholder="Search members…"
  value={query}
/>;
```

The icon replaces a visible label, so `aria-label` is required. Say what is searched, not only
"Search".

## When to use it

Use it above a list or a table. The toolbar of a data table already has one that waits until people
stop typing and keeps the search in the address.

If the list is on a server, wait a moment after the last key before you ask for results.
To choose something rather than filter, use a [combobox field](/ui/combobox-field/).
