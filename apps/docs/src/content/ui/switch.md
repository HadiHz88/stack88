---
title: 'Switch'
description: 'Turns one setting on or off at once, with no button to save it.'
section: 'Forms'
order: 10
component:
  folder: switch
  baseUi: switch
  types: [SwitchFieldProps, SwitchProps, ChoiceFieldProps]
---

## Usage

```tsx
import { SwitchField } from '@stack88/ui';

<SwitchField checked={isOn} label="Weekly digest" onCheckedChange={setOn} />;
```

`SwitchField` puts the switch at the end of the line, after its text. `Switch` is the control alone and
needs an `aria-label`.

## When to use it

Use it for a setting that applies as soon as it moves. If people have to press Save afterwards, use a
[checkbox](/ui/checkbox/).

Because it acts at once, saving can fail after the switch has moved. Move it back and say so, as in the
example below.

The label names the setting and does not change with it: "Weekly digest", not "Turn on weekly digest".
