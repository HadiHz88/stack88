---
title: 'Button'
description: 'Does something when pressed. Five looks, three sizes, and a loading state.'
section: 'Actions'
order: 1
component:
  folder: button
  baseUi: button
  types: [ButtonProps]
---

## Usage

```tsx
import { Button } from '@stack88/ui';

<Button onClick={save}>Save changes</Button>;
```

It takes every attribute of a `<button>`. Its `type` is `button` unless you say otherwise, so one placed
in a form does not send it by accident. The one that should needs `type="submit"`.

## Which look

- **`primary`** for the main action. One on a screen is enough.
- **`secondary`** and **`outline`** for the others.
- **`ghost`** for actions that repeat, such as those on each row of a list.
- **`danger`** for an action that removes something. Ask first with a
  [confirm dialog](/ui/confirm-dialog/) if it cannot be undone.

Write what will happen, as a verb: "Delete project", not "OK".

## A link that looks like a button

If it goes to another page, it is a link, so people can open it in a new tab. Give the link the
button's classes:

```tsx
import { buttonVariants } from '@stack88/ui';

<Link className={buttonVariants({ variant: 'outline' })} to="/projects">
  All projects
</Link>;
```
