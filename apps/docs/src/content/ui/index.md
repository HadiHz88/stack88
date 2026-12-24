---
title: 'UI components'
description: 'The components every project starts with, live: press, type and open them.'
section: 'Overview'
order: 1
---

The web app does not start from bare HTML. `packages/ui` holds its components, built on
[Base UI](https://base-ui.com) for keyboard, focus and screen reader behaviour, and styled with
Tailwind v4. `packages/table` adds data tables on top.

```tsx
import { Button } from '@stack88/ui';
import { PlusIcon } from '@stack88/ui/icons';
```

The code is yours. The package lives in your repository, under your own npm scope, so a change to
a component is an edit rather than an override.

- **They hold no data.** Components take props and nothing else. State, URL sync and requests
  belong to the app, or to a behaviour package such as `table`.
- **They follow the theme.** Colours are roles such as `bg-surface` and `text-accent`, so light and
  dark need no extra classes. Switch the theme in this site's header to see both.
- **They mirror for Arabic.** Spacing and position use logical utilities such as `ps-4`, so nothing
  is written twice for right to left.
- **They carry no copy.** Labels such as `revealLabel` come in as props, already translated.

A component with its own page, such as [Select field](/ui/select-field/), shows how to use it, every
prop, and which file to edit. The rest are below, and get their pages one group at a time.

Your project has a wider catalogue than this page: run `pnpm dev` and open
`http://localhost:5174/ui` for every variant, size and colour. It exists only in development.
