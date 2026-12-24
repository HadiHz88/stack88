---
title: 'Callout'
description: 'A message that stays in the page, for something people should know here.'
section: 'Display'
order: 3
component:
  folder: callout
  types: [CalloutProps, CalloutVariant]
---

## Usage

```tsx
import { Callout } from '@stack88/ui';

<Callout variant="warning">This account has no recovery email.</Callout>;
```

`icon` replaces the icon. A `neutral` callout has none.

A `danger` callout is an alert: screen readers interrupt to read it when it appears. Pass
`alert={false}` when it is already there as the page loads, and `alert` to interrupt for another kind.

## When to use it

Use it for something that stays true until people act: an unpaid invoice, a page that failed to load, a
setting only admins can see. Say what to do next, and put the button or the link beside it.

- For news about something people just did, use a [toast](/ui/toaster/).
- For one field that is wrong, use that field's `error`.
