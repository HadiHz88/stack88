---
title: 'Icons'
description: 'Phosphor icons, all from one import, and how to size, colour and name them.'
section: 'Overview'
order: 4
---

## Usage

```tsx
import { BellIcon } from '@stack88/ui/icons';

<BellIcon aria-hidden="true" className="size-4" />;
```

The icons are [Phosphor](https://phosphoricons.com). Find one on its site, and add `Icon` to its name:
"pencil simple" is `PencilSimpleIcon`. Only the icons you import end up in the app.

Import them from `@stack88/ui/icons`, never from the Phosphor package, so the whole project uses one set
and could change it in one place.

## Size, colour and weight

- **Size** comes from a class: `size-4` beside small text, `size-5` or `size-6` alone.
- **Colour** is the colour of the text around it. Set `text-muted` or `text-danger` to change it.
- **Weight** is a prop: `regular` by default. Use `bold` when the icon is very small and `fill` for a
  state, such as a selected heart.

## Say what it means

Most icons sit beside a word that says the same thing. Hide those from screen readers with
`aria-hidden="true"`.

An icon alone in a button says nothing to someone who cannot see it, so name the button:

```tsx
<Button aria-label="Delete the project" variant="ghost">
  <TrashIcon aria-hidden="true" className="size-4" />
</Button>
```

## Right to left

An arrow that means "next" points the other way in Arabic. Flip it with `rtl:-scale-x-100`. Leave
alone the icons that show a thing, such as a clock or a pencil.
