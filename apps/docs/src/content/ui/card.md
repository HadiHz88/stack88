---
title: 'Card'
description: 'A raised surface that groups what belongs together.'
section: 'Display'
order: 4
component:
  folder: card
  types: [CardProps]
---

## Usage

```tsx
import { Card } from '@stack88/ui';

<Card title="Team plan">
  <p>Ten seats, billed on the first of each month.</p>
</Card>;
```

With a `title`, it is a `<section>` with an `<h2>`, and its parts are spaced for you. Without one, it is a
plain `<div>`.

`render` makes it another element, such as a list or a link. `padding="none"` lets a list or a
[table](/ui/table/) reach the edges. Add `overflow-hidden` then, so the corners stay round.

## When to use it

Use it to separate groups on a page that has several, such as the parts of a settings page.

Do not put a card in a card. Inside one, a heading or a [separator](/ui/separator/) is enough.
