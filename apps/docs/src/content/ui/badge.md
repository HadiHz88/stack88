---
title: 'Badge'
description: 'A small label for the state or the kind of a record.'
section: 'Display'
order: 2
component:
  folder: badge
  types: [BadgeProps]
---

## Usage

```tsx
import { Badge } from '@stack88/ui';

<Badge variant="success">Active</Badge>;
```

## Which colour

- **`neutral`** for most: a role, a type, a draft.
- **`accent`** for the one that stands out, such as Admin.
- **`success`**, **`warning`** and **`danger`** for a state that is good, needs attention or is wrong.

The word carries the meaning, and the colour only helps to find it. If every row has a coloured badge,
none of them stands out.

## When to use it

Use one or two words that describe the record. It cannot be pressed. For something people can press, use a
[button](/ui/button/) with `size="sm"`, and for a filter, use [filters](/ui/filters/).
