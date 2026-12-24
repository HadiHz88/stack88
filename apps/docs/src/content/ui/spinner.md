---
title: 'Spinner'
description: 'A turning circle that says something is on its way.'
section: 'Display'
order: 6
component:
  folder: spinner
  types: [SpinnerProps]
---

## Usage

```tsx
import { Spinner } from '@stack88/ui';

<Spinner label="Loading the members" />;
```

Pass `label` when nothing else on the page says what is loading. Leave it out when a word beside the
spinner already does.

It takes the colour of the text around it.

## When to use it

- In a button, use [`loading`](/ui/button/), which adds the spinner and turns the button off.
- For a page or a list, wait a moment before you show it. Most answers arrive sooner, and a spinner that
  flashes makes them feel slower.
- When the page already shows older data, keep it on screen while the new data loads.
