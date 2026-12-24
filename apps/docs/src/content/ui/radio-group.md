---
title: 'Radio group'
description: 'One choice from a few, each in a card with room for an explanation.'
section: 'Forms'
order: 11
component:
  folder: radio-group
  baseUi: radio-group
  types: [RadioGroupProps, RadioCardProps]
---

## Usage

```tsx
import { RadioCard, RadioGroup } from '@stack88/ui';

<RadioGroup aria-label="Access" onValueChange={setAccess} value={access}>
  <RadioCard description="Nobody else can open it." label="Only you" value="private" />
  <RadioCard description="Every member can edit." label="Your team" value="team" />
</RadioGroup>;
```

Name the group with `aria-label`, or with `aria-labelledby` and the id of a heading above it. `value`
is always set, so start with the choice that is safest or most common.

## When to use it

Use it for two to five options that need explaining, when the choice deserves the space.

- For options that are clear from one word, use a [segmented control](/ui/segmented-control/).
- For more than five, use a [select field](/ui/select-field/).

Explain a disabled card in its description, or people cannot tell what would turn it on.
