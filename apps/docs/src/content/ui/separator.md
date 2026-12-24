---
title: 'Separator'
description: 'A thin line between two groups, with or without a word in it.'
section: 'Display'
order: 5
component:
  folder: separator
  baseUi: separator
  types: [SeparatorProps, LabelledSeparatorProps]
---

## Usage

```tsx
import { LabelledSeparator, Separator } from '@stack88/ui';

<Separator />
<Separator orientation="vertical" />
<LabelledSeparator>or</LabelledSeparator>
```

A vertical one is as tall as a line of text. In a taller row, give it a height with `className`.

## When to use it

Try space first. A gap often separates two groups well enough, and a page with many lines looks busy.

`LabelledSeparator` is for two ways of doing the same thing, such as signing in with a password or with a
code.

In a menu, use `MenuSeparator`, which belongs to the [menu](/ui/menu/).
