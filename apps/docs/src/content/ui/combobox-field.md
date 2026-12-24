---
title: 'Combobox field'
description: 'Picks several options from a long list by typing, and keeps them as chips.'
section: 'Forms'
order: 8
component:
  folder: combobox
  baseUi: combobox
  types: [ComboboxFieldProps, ComboboxOption, FieldTextProps]
---

## Usage

```tsx
import { ComboboxField, type ComboboxOption } from '@stack88/ui';

const [topics, setTopics] = useState<ComboboxOption[]>([]);

<ComboboxField
  emptyMessage="No topics match your search."
  label="Topics"
  onValueChange={setTopics}
  options={TOPICS}
  removeLabel={(label) => `Remove ${label}`}
  value={topics}
/>;
```

`value` holds whole options rather than their ids, so a chip keeps its text after the list changes.
When you save, send `topics.map((topic) => topic.value)`.

`max` stops new choices once it is reached, and those already made can still be removed. Say the limit in
the description too.

## When to use it

Use it when people may pick more than one, from a list too long to read.

- For one choice from a short list, use a [select field](/ui/select-field/).
- For a handful of options that fit on the page, use [checkboxes](/ui/checkbox/), which show them
  all.
