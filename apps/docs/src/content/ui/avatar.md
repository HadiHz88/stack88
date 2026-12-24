---
title: 'Avatar'
description: 'A person’s photo, or their initials when there is none.'
section: 'Display'
order: 2
component:
  folder: avatar
  baseUi: avatar
  types: [AvatarProps]
---

## Usage

```tsx
import { Avatar } from '@stack88/ui';

<Avatar name={user.name} src={user.image} />;
```

Always pass the name. It gives the initials, and screen readers say it. `src` can be `null`, so you can
hand over the user's photo without a check.

While a photo loads, the initials wait a moment before they show, so they do not flash on a fast
connection.

## When to use it

Use it to recognise people at a glance, in a list, a comment or a header. When the name is written beside
it, hide the avatar with `aria-hidden="true"`, or the name is read twice.

A project's logo or a product's picture is not a person. Use an image with its own `alt`.
